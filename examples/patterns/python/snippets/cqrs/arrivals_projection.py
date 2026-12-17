# Généré depuis la fiche system/data/cqrs (bloc « arrivals_projection.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import sqlite3


def project(conn: sqlite3.Connection, event: dict) -> None:
    """Met à jour la vue « arrivées du jour » à partir d'un événement du domaine."""
    match event["type"]:
        case "BookingConfirmed":
            conn.execute(
                "INSERT INTO arrivals_view (booking_id, check_in, guest_name, room, paid) "
                "VALUES (?, ?, ?, NULL, 0)",
                (event["booking_id"], event["check_in"], event["guest_name"]),
            )
        case "DepositPaid":
            conn.execute(
                "UPDATE arrivals_view SET paid = 1 WHERE booking_id = ?", (event["booking_id"],)
            )
        case "RoomAssigned":
            conn.execute(
                "UPDATE arrivals_view SET room = ? WHERE booking_id = ?",
                (event["room"], event["booking_id"]),
            )
        case "BookingCancelled":
            conn.execute("DELETE FROM arrivals_view WHERE booking_id = ?", (event["booking_id"],))


def arrivals_on(conn: sqlite3.Connection, day: str) -> list[tuple]:
    return conn.execute(
        "SELECT guest_name, room, paid FROM arrivals_view WHERE check_in = ? ORDER BY guest_name",
        (day,),
    ).fetchall()
