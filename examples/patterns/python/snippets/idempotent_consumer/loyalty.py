# Généré depuis la fiche system/data/idempotent-consumer (bloc « loyalty.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import sqlite3


def on_stay_completed(
    conn: sqlite3.Connection, message_id: str, customer_id: str, points: int
) -> bool:
    """Renvoie False si ce message avait déjà été traité."""
    with conn:  # une seule transaction : la trace et l'effet, ou aucun des deux
        is_new = conn.execute(
            "INSERT INTO inbox (consumer, message_id) VALUES ('loyalty', ?) ON CONFLICT DO NOTHING",
            (message_id,),
        ).rowcount
        if not is_new:
            return False  # doublon : rien à faire, mais on confirme quand même au courtier
        conn.execute("UPDATE customers SET points = points + ? WHERE id = ?", (points, customer_id))
    return True
