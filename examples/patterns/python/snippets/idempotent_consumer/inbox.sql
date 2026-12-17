-- Généré depuis la fiche system/data/idempotent-consumer (bloc « inbox.sql »).
-- Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
CREATE TABLE inbox (
    consumer     TEXT NOT NULL,  -- qui a traité : un autre service a sa propre trace
    message_id   TEXT NOT NULL,  -- choisi par l'émetteur, le même à chaque livraison
    processed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (consumer, message_id)
);
