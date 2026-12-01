CREATE TABLE restaurante_configuracoes (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    status_aberto BOOLEAN,
    impacto_refeicoes BIGINT CHECK (impacto_refeicoes IS NULL OR impacto_refeicoes >= 0),
    data_inicio_acumulo DATE NOT NULL
);

CREATE TABLE impacto_fechamentos_diarios (
    data DATE PRIMARY KEY,
    fichas_acumuladas INTEGER NOT NULL CHECK (fichas_acumuladas >= 0)
);

INSERT INTO restaurante_configuracoes (id, status_aberto, impacto_refeicoes, data_inicio_acumulo)
VALUES (
    1,
    NULL,
    NULL,
    (CURRENT_TIMESTAMP AT TIME ZONE 'America/Fortaleza')::date
);
