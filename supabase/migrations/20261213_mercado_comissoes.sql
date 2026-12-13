BEGIN;

ALTER TABLE public.mercado_encomendas
    ADD COLUMN IF NOT EXISTS comissao_percentual NUMERIC(5,2)
        CHECK (
            comissao_percentual IS NULL
            OR comissao_percentual BETWEEN 0 AND 100
        ),
    ADD COLUMN IF NOT EXISTS comissao_agroinova NUMERIC(14,2)
        CHECK (
            comissao_agroinova IS NULL
            OR comissao_agroinova >= 0
        ),
    ADD COLUMN IF NOT EXISTS liquido_vendedor NUMERIC(14,2)
        CHECK (
            liquido_vendedor IS NULL
            OR liquido_vendedor >= 0
        );

CREATE OR REPLACE FUNCTION public.calcular_comissao_mercado()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW.metodo_pagamento = 'demonstracao'
       AND NEW.estado = 'aguardando_pagamento'
       AND NEW.estado_pagamento = 'demonstracao_pendente' THEN

        NEW.comissao_percentual := 5.00;

        NEW.comissao_agroinova :=
            ROUND(NEW.subtotal * NEW.comissao_percentual / 100, 2);

        NEW.liquido_vendedor :=
            ROUND(NEW.subtotal - NEW.comissao_agroinova, 2);
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_calcular_comissao_mercado
ON public.mercado_encomendas;

CREATE TRIGGER trg_calcular_comissao_mercado
BEFORE INSERT ON public.mercado_encomendas
FOR EACH ROW
EXECUTE FUNCTION public.calcular_comissao_mercado();

REVOKE ALL ON FUNCTION public.calcular_comissao_mercado()
FROM PUBLIC, anon, authenticated;

COMMIT;