# Généré depuis la fiche system/data/transactional-outbox (bloc « outbox.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import json
import sqlite3
import uuid
from collections.abc import Callable


def cancel_booking(conn: sqlite3.Connection, booking_id: str) -> None:
    with conn:  # une seule transaction : la modification et le message
        conn.execute("UPDATE bookings SET status = 'cancelled' WHERE id = ?", (booking_id,))
        conn.execute(
            "INSERT INTO outbox (id, topic, payload) VALUES (?, ?, ?)",
            (str(uuid.uuid4()), "booking.cancelled", json.dumps({"booking_id": booking_id})),
        )


def relay(conn: sqlite3.Connection, publish: Callable[[str, str, str], None]) -> int:
    rows = conn.execute(
        "SELECT id, topic, payload FROM outbox WHERE sent_at IS NULL ORDER BY rowid"
    ).fetchall()
    for message_id, topic, payload in rows:
        publish(topic, message_id, payload)  # une panne ici : republié au prochain passage
        with conn:
            conn.execute(
                "UPDATE outbox SET sent_at = CURRENT_TIMESTAMP WHERE id = ?", (message_id,)
            )
    return len(rows)
