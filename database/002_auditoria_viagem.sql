
BEGIN;

CREATE TABLE IF NOT EXISTS auditoria_viagem (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    viagem_id BIGINT NOT NULL,

    acao VARCHAR(30) NOT NULL,

    usuario VARCHAR(150) NOT NULL,

    dados_anteriores JSONB,

    dados_novos JSONB,

    justificativa TEXT,

    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_auditoria_viagem
        FOREIGN KEY (viagem_id)
        REFERENCES viagem(id)
        ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS idx_auditoria_viagem_data
    ON auditoria_viagem(viagem_id, criado_em);

COMMIT;
