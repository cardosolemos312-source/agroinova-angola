-- AGROINOVA ANGOLA
-- Checkout transaccional do Mercado.
-- Uma encomenda por vendedor, por compra.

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
    v_vendedor_id UUID;
    v_encomenda_id UUID;
    v_subtotal NUMERIC(14,2);
    v_resultado JSONB := '[]'::JSONB;
    v_total_itens INTEGER;
    v_total_produtos INTEGER;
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
        AS x(product_id UUID, quantidade NUMERIC);

    IF v_total_itens = 0 OR v_total_itens <> v_total_produtos THEN
        RAISE EXCEPTION 'Existem produtos repetidos ou inválidos no carrinho.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC)
        WHERE x.product_id IS NULL
           OR x.quantidade IS NULL
           OR x.quantidade <= 0
    ) THEN
        RAISE EXCEPTION 'Existem quantidades ou identificadores inválidos.';
    END IF;

    -- Bloqueia os produtos numa ordem estável para evitar
    -- conflitos entre compras simultâneas.
    FOR v_produto_id IN
        SELECT p.id
        FROM public.mercado_produtos p
        WHERE p.id IN (
            SELECT x.product_id
            FROM jsonb_to_recordset(p_itens)
                AS x(product_id UUID, quantidade NUMERIC)
        )
        ORDER BY p.id
        FOR UPDATE
    LOOP
        NULL;
    END LOOP;

    -- Confirma que todos os produtos existem, estão aprovados,
    -- têm preço fixo e pertencem a vendedores activos.
    IF (
        SELECT COUNT(*)
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
        JOIN public.mercado_vendedores v
            ON v.id = p.vendedor_id
        WHERE p.estado = 'aprovado'
          AND p.preco IS NOT NULL
          AND p.preco >= 0
          AND p.preco_negociavel = FALSE
          AND p.quantidade >= x.quantidade
          AND v.estado = 'ativo'
    ) <> v_total_itens THEN
        RAISE EXCEPTION 'Um ou mais produtos estão indisponíveis, sem preço fixo ou sem stock suficiente.';
    END IF;

    -- Cria uma encomenda independente por vendedor.
    FOR v_vendedor_id, v_subtotal IN
        SELECT
            p.vendedor_id,
            ROUND(SUM(p.preco * x.quantidade), 2)
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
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
            p.preco,
            ROUND(p.preco * x.quantidade, 2)
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC)
        JOIN public.mercado_produtos p
            ON p.id = x.product_id
        WHERE p.vendedor_id = v_vendedor_id;

        -- Reserva o stock para impedir venda duplicada.
        UPDATE public.mercado_produtos p
        SET quantidade = p.quantidade - x.quantidade,
            updated_at = NOW()
        FROM jsonb_to_recordset(p_itens)
            AS x(product_id UUID, quantidade NUMERIC)
        WHERE p.id = x.product_id
          AND p.vendedor_id = v_vendedor_id;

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

-- Apenas o servidor, através da chave de serviço,
-- pode executar esta função.
REVOKE ALL ON FUNCTION public.criar_checkout_mercado(
    UUID, JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.criar_checkout_mercado(
    UUID, JSONB, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO service_role;

-- Reposição segura de stock após expiração da reserva.
CREATE OR REPLACE FUNCTION public.expirar_encomendas_mercado()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_encomenda RECORD;
    v_total INTEGER := 0;
BEGIN
    FOR v_encomenda IN
        SELECT e.id
        FROM public.mercado_encomendas e
        WHERE e.estado = 'aguardando_pagamento'
          AND e.estado_pagamento IN ('demonstracao_pendente', 'pendente')
          AND e.reserva_expira_em <= NOW()
          AND e.stock_reposto = FALSE
        ORDER BY e.reserva_expira_em
        FOR UPDATE SKIP LOCKED
    LOOP
        UPDATE public.mercado_produtos p
        SET quantidade = p.quantidade + i.quantidade,
            updated_at = NOW()
        FROM public.mercado_encomenda_itens i
        WHERE i.encomenda_id = v_encomenda.id
          AND i.produto_id = p.id;

        UPDATE public.mercado_encomendas
        SET estado = 'cancelado',
            estado_pagamento = 'cancelado',
            stock_reposto = TRUE,
            atualizado_em = NOW()
        WHERE id = v_encomenda.id
          AND stock_reposto = FALSE;

        IF FOUND THEN
            v_total := v_total + 1;
        END IF;
    END LOOP;

    RETURN v_total;
END;
$$;

REVOKE ALL ON FUNCTION public.expirar_encomendas_mercado()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.expirar_encomendas_mercado()
TO service_role;

-- Confirmação segura do pagamento de uma encomenda.
CREATE OR REPLACE FUNCTION public.confirmar_pagamento_mercado(
    p_encomenda_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_encomenda public.mercado_encomendas%ROWTYPE;
BEGIN
    IF p_encomenda_id IS NULL THEN
        RAISE EXCEPTION 'Identificador da encomenda inválido.';
    END IF;

    SELECT *
    INTO v_encomenda
    FROM public.mercado_encomendas
    WHERE id = p_encomenda_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Encomenda não encontrada.';
    END IF;

    -- Permite repetir uma confirmação já concluída sem duplicar operações.
    IF v_encomenda.estado = 'pago'
       AND v_encomenda.estado_pagamento = 'pago' THEN
        RETURN jsonb_build_object(
            'sucesso', TRUE,
            'encomenda_id', v_encomenda.id,
            'estado', 'pago',
            'mensagem', 'Pagamento já confirmado.'
        );
    END IF;

    IF v_encomenda.estado <> 'aguardando_pagamento'
       OR v_encomenda.estado_pagamento NOT IN (
           'demonstracao_pendente',
           'pendente'
       )
       OR v_encomenda.stock_reposto = TRUE THEN
        RAISE EXCEPTION 'Esta encomenda já não pode receber pagamento.';
    END IF;

    IF v_encomenda.reserva_expira_em <= NOW() THEN
        RAISE EXCEPTION 'A reserva expirou. Não é possível confirmar o pagamento.';
    END IF;

    UPDATE public.mercado_encomendas
    SET estado = 'pago',
        estado_pagamento = 'pago',
        atualizado_em = NOW()
    WHERE id = p_encomenda_id;

    RETURN jsonb_build_object(
        'sucesso', TRUE,
        'encomenda_id', p_encomenda_id,
        'estado', 'pago',
        'mensagem', 'Pagamento confirmado.'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.confirmar_pagamento_mercado(UUID)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.confirmar_pagamento_mercado(UUID)
TO service_role;
