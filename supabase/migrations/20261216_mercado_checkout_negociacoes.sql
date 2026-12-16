ALTER TABLE public.mercado_negociacoes
    ADD COLUMN IF NOT EXISTS encomenda_id UUID
    REFERENCES public.mercado_encomendas(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_mercado_negociacoes_encomenda_id
    ON public.mercado_negociacoes(encomenda_id)
    WHERE encomenda_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.criar_checkout_mercado(
    p_comprador_id UUID,
    p_itens JSONB,
    p_destinatario TEXT,
    p_telefone_entrega TEXT,
    p_provincia_entrega TEXT,
    p_municipio_entrega TEXT,
    p_endereco_entrega TEXT,
    p_instrucoes_entrega TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_grupo_compra_id UUID := gen_random_uuid();
    v_produto_id UUID;
    v_negociacao_id UUID;
    v_vendedor_id UUID;
    v_encomenda_id UUID;
    v_subtotal NUMERIC(14,2);
    v_resultado JSONB := '[]'::JSONB;
    v_total_itens INTEGER;
    v_total_produtos INTEGER;
    v_negociacoes_esperadas INTEGER;
    v_negociacoes_associadas INTEGER;
BEGIN
    IF p_comprador_id IS NULL THEN
        RAISE EXCEPTION 'Comprador inválido.';
    END IF;

    IF p_itens IS NULL
       OR jsonb_typeof(p_itens) <> 'array'
       OR jsonb_array_length(p_itens) = 0 THEN
        RAISE EXCEPTION 'O carrinho está vazio.';
    END IF;

    IF NULLIF(TRIM(p_destinatario), '') IS NULL
       OR NULLIF(TRIM(p_telefone_entrega), '') IS NULL
       OR NULLIF(TRIM(p_provincia_entrega), '') IS NULL
       OR NULLIF(TRIM(p_municipio_entrega), '') IS NULL
       OR NULLIF(TRIM(p_endereco_entrega), '') IS NULL THEN
        RAISE EXCEPTION 'Preencha todos os dados obrigatórios de entrega.';
    END IF;

    SELECT COUNT(*), COUNT(DISTINCT x.product_id)
    INTO v_total_itens, v_total_produtos
    FROM jsonb_to_recordset(p_itens)
        AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID);

    IF v_total_itens = 0 OR v_total_itens <> v_total_produtos THEN
        RAISE EXCEPTION 'Existem produtos repetidos ou inválidos no carrinho.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        WHERE x.product_id IS NULL
           OR x.quantidade IS NULL
           OR x.quantidade <= 0
    ) THEN
        RAISE EXCEPTION 'Existem quantidades ou identificadores inválidos.';
    END IF;

    -- Bloquear os produtos para evitar alterações concorrentes no stock.
    FOR v_produto_id IN
        SELECT p.id
        FROM public.mercado_produtos p
        WHERE p.id IN (
            SELECT x.product_id
            FROM jsonb_to_recordset(p_itens)
                AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        )
        ORDER BY p.id
        FOR UPDATE
    LOOP
        NULL;
    END LOOP;

    -- Bloquear as negociações aceites para impedir a sua reutilização.
    FOR v_negociacao_id IN
        SELECT n.id
        FROM public.mercado_negociacoes n
        JOIN jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
            ON x.negociacao_id = n.id
        ORDER BY n.id
        FOR UPDATE OF n
    LOOP
        NULL;
    END LOOP;

    -- Validar produtos fixos e produtos com negociação aceite.
    IF (
        SELECT COUNT(*)
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
        JOIN public.mercado_vendedores v
            ON v.id = p.vendedor_id
        WHERE p.estado = 'aprovado'
          AND p.quantidade >= x.quantidade
          AND v.estado = 'ativo'
          AND (
              (
                  p.preco_negociavel = FALSE
                  AND p.preco IS NOT NULL
                  AND p.preco >= 0
                  AND x.negociacao_id IS NULL
              )
              OR
              (
                  p.preco_negociavel = TRUE
                  AND x.negociacao_id IS NOT NULL
                  AND EXISTS (
                      SELECT 1
                      FROM public.mercado_negociacoes n
                      WHERE n.id = x.negociacao_id
                        AND n.produto_id = p.id
                        AND n.vendedor_id = p.vendedor_id
                        AND n.comprador_id = p_comprador_id
                        AND n.estado = 'aceite'
                        AND n.preco_proposto > 0
                        AND n.quantidade = x.quantidade
                        AND n.encomenda_id IS NULL
                  )
              )
          )
    ) <> v_total_itens THEN
        RAISE EXCEPTION 'Um ou mais produtos estão indisponíveis, sem preço válido, sem stock suficiente ou sem negociação aceite.';
    END IF;

    -- Criar uma encomenda por vendedor, usando o preço negociado quando existir.
    FOR v_vendedor_id, v_subtotal IN
        SELECT
            p.vendedor_id,
            ROUND(
                SUM(COALESCE(n.preco_proposto, p.preco) * x.quantidade),
                2
            )
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
        LEFT JOIN public.mercado_negociacoes n
            ON n.id = x.negociacao_id
        GROUP BY p.vendedor_id
        ORDER BY p.vendedor_id
    LOOP
        INSERT INTO public.mercado_encomendas (
            grupo_compra_id,
            comprador_id,
            vendedor_id,
            destinatario,
            telefone_entrega,
            provincia_entrega,
            municipio_entrega,
            endereco_entrega,
            instrucoes_entrega,
            subtotal,
            custo_entrega,
            total,
            moeda,
            estado,
            metodo_pagamento,
            estado_pagamento
        )
        VALUES (
            v_grupo_compra_id,
            p_comprador_id,
            v_vendedor_id,
            TRIM(p_destinatario),
            TRIM(p_telefone_entrega),
            TRIM(p_provincia_entrega),
            TRIM(p_municipio_entrega),
            TRIM(p_endereco_entrega),
            NULLIF(TRIM(p_instrucoes_entrega), ''),
            v_subtotal,
            0,
            v_subtotal,
            'AOA',
            'aguardando_pagamento',
            'demonstracao',
            'demonstracao_pendente'
        )
        RETURNING id INTO v_encomenda_id;

        INSERT INTO public.mercado_encomenda_itens (
            encomenda_id,
            produto_id,
            nome_produto,
            unidade,
            quantidade,
            preco_unitario,
            subtotal
        )
        SELECT
            v_encomenda_id,
            p.id,
            p.nome,
            p.unidade,
            x.quantidade,
            COALESCE(n.preco_proposto, p.preco),
            ROUND(COALESCE(n.preco_proposto, p.preco) * x.quantidade, 2)
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
        LEFT JOIN public.mercado_negociacoes n
            ON n.id = x.negociacao_id
        WHERE p.vendedor_id = v_vendedor_id;

        UPDATE public.mercado_produtos p
        SET quantidade = p.quantidade - x.quantidade,
            updated_at = NOW()
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        WHERE p.id = x.product_id
          AND p.vendedor_id = v_vendedor_id;

        -- Associar cada negociação à encomenda criada.
        SELECT COUNT(*)
        INTO v_negociacoes_esperadas
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
        WHERE p.vendedor_id = v_vendedor_id
          AND x.negociacao_id IS NOT NULL;

        UPDATE public.mercado_negociacoes n
        SET encomenda_id = v_encomenda_id,
            actualizada_em = NOW()
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC, negociacao_id UUID)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
        WHERE n.id = x.negociacao_id
          AND p.vendedor_id = v_vendedor_id
          AND n.encomenda_id IS NULL
          AND n.estado = 'aceite'
          AND n.comprador_id = p_comprador_id
          AND n.produto_id = p.id
          AND n.quantidade = x.quantidade
          AND n.preco_proposto > 0;

        GET DIAGNOSTICS v_negociacoes_associadas = ROW_COUNT;

        IF v_negociacoes_associadas <> v_negociacoes_esperadas THEN
            RAISE EXCEPTION 'Não foi possível associar todas as negociações à encomenda.';
        END IF;

        v_resultado := v_resultado || jsonb_build_array(
            jsonb_build_object(
                'encomenda_id', v_encomenda_id,
                'vendedor_id', v_vendedor_id,
                'subtotal', v_subtotal,
                'estado', 'aguardando_pagamento',
                'estado_pagamento', 'demonstracao_pendente'
            )
        );
    END LOOP;

    RETURN jsonb_build_object(
        'grupo_compra_id', v_grupo_compra_id,
        'encomendas', v_resultado
    );
END;
$$;

REVOKE ALL ON FUNCTION public.criar_checkout_mercado(
    UUID, JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.criar_checkout_mercado(
    UUID, JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO service_role;