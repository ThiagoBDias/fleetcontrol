
BEGIN;

ALTER TABLE public.viagem
DROP CONSTRAINT IF EXISTS ck_viagem_status;

ALTER TABLE public.viagem
ADD CONSTRAINT ck_viagem_status
CHECK (
    status IN (
        'EM_ANDAMENTO',
        'FINALIZADA',
        'EM_CORRECAO',
        'EM_CONTINGENCIA',
        'AGUARDANDO_APROVACAO',
        'APROVADA',
        'CANCELADA'
    )
);

COMMIT;
