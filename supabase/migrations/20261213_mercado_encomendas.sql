-- AGROINOVA ANGOLA
-- Estrutura inicial de encomendas do Mercado.
-- Compras com varios vendedores geram encomendas independentes.

CREATE TABLE public.mercado_encomendas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grupo_compra_id UUID NOT NULL,
    comprador_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    vendedor_id UUID NOT NULL REFERENCES public.mercado_vendedores(id) ON DELETE RESTRICT,

    destinatario TEXT NOT NULL,
    telefone_entrega TEXT NOT NULL,
    provincia_entrega TEXT NOT NULL,
    municipio_entrega TEXT NOT NULL,
    endereco_entrega TEXT NOT NULL,
    instrucoes_entrega TEXT,

    subtotal NUMERIC(14,2) NOT NULL CHECK (subtotal >= 0),
    custo_entrega NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (custo_entrega >= 0),
    total NUMERIC(14,2) NOT NULL CHECK (total >= 0),
    moeda TEXT NOT NULL DEFAULT 'AOA',

    estado TEXT NOT NULL DEFAULT 'aguardando_pagamento'
        CHECK (estado IN (
            'aguardando_pagamento',
            'pago',
            'em_preparacao',
            'enviado',
            'entregue',
            'cancelado'
        )),

    metodo_pagamento TEXT NOT NULL DEFAULT 'demonstracao'
        CHECK (metodo_pagamento IN (
            'demonstracao',
            'referencia',
            'multicaixa_express',
            'unitel_money',
            'outro'
        )),

    estado_pagamento TEXT NOT NULL DEFAULT 'demonstracao_pendente'
        CHECK (estado_pagamento IN (
            'demonstracao_pendente',
            'pendente',
            'pago',
            'falhado',
            'cancelado',
            'reembolsado'
        )),

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reserva_expira_em TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 minutes'),
    stock_reposto BOOLEAN NOT NULL DEFAULT FALSE,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.mercado_encomenda_itens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    encomenda_id UUID NOT NULL
        REFERENCES public.mercado_encomendas(id) ON DELETE CASCADE,
    produto_id UUID
        REFERENCES public.mercado_produtos(id) ON DELETE SET NULL,

    nome_produto TEXT NOT NULL,
    unidade TEXT NOT NULL,
    quantidade NUMERIC(14,3) NOT NULL CHECK (quantidade > 0),
    preco_unitario NUMERIC(14,2) NOT NULL CHECK (preco_unitario >= 0),
    subtotal NUMERIC(14,2) NOT NULL CHECK (subtotal >= 0),

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mercado_encomendas_comprador
    ON public.mercado_encomendas (comprador_id, criado_em DESC);

CREATE INDEX idx_mercado_encomendas_vendedor
    ON public.mercado_encomendas (vendedor_id, criado_em DESC);

CREATE INDEX idx_mercado_encomendas_grupo
    ON public.mercado_encomendas (grupo_compra_id);

CREATE INDEX idx_mercado_encomenda_itens_encomenda
    ON public.mercado_encomenda_itens (encomenda_id);

ALTER TABLE public.mercado_encomendas
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.mercado_encomenda_itens
    ENABLE ROW LEVEL SECURITY;

-- O comprador consulta as suas encomendas.
-- O vendedor consulta apenas as encomendas destinadas a si.

CREATE POLICY "mercado_encomendas_consulta_participantes"
ON public.mercado_encomendas
FOR SELECT
TO authenticated
USING (
    comprador_id = auth.uid()
    OR EXISTS (
        SELECT 1
        FROM public.mercado_vendedores v
        WHERE v.id = mercado_encomendas.vendedor_id
          AND v.user_id = auth.uid()
    )
);

-- Os itens só podem ser consultados por participantes da encomenda.

CREATE POLICY "mercado_encomenda_itens_consulta_participantes"
ON public.mercado_encomenda_itens
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.mercado_encomendas e
        WHERE e.id = mercado_encomenda_itens.encomenda_id
          AND (
              e.comprador_id = auth.uid()
              OR EXISTS (
                  SELECT 1
                  FROM public.mercado_vendedores v
                  WHERE v.id = e.vendedor_id
                    AND v.user_id = auth.uid()
              )
          )
    )
);

-- Sem politicas publicas de INSERT, UPDATE ou DELETE.
-- A criacao e gestao das encomendas sera feita por API autenticada
-- no servidor, com validacao do utilizador e dos produtos.