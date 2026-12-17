# Généré depuis la fiche patterns/enterprise/optimistic-pessimistic-lock (bloc « optimistic_update.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import sqlite3


class ConcurrentModification(Exception):
    """La réservation a été modifiée depuis qu'on l'a lue."""


def update_dates(
    conn: sqlite3.Connection, booking_id: str, check_in: str, check_out: str, read_version: int
) -> int:
    cur = conn.execute(
        "UPDATE bookings SET check_in = ?, check_out = ?, version = version + 1 "
        "WHERE id = ? AND version = ?",
        (check_in, check_out, booking_id, read_version),
    )
    if cur.rowcount == 0:
        raise ConcurrentModification(booking_id)
    return read_version + 1
