# Généré depuis la fiche patterns/enterprise/repository (bloc « booking_repository.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import sqlite3
import uuid
from datetime import date
from typing import Protocol

from entity.booking import Booking, Status
from value_object.stay_period import StayPeriod


class BookingRepository(Protocol):
    def by_id(self, id: uuid.UUID) -> Booking | None: ...
    def arriving_on(self, day: date) -> list[Booking]: ...
    def save(self, booking: Booking) -> None: ...


_SELECT = "SELECT id, check_in, check_out, status FROM bookings"


def _to_booking(row: tuple[str, str, str, str]) -> Booking:
    id, check_in, check_out, status = row
    period = StayPeriod(date.fromisoformat(check_in), date.fromisoformat(check_out))
    return Booking(period, Status(status), uuid.UUID(id))


class SqliteBookingRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def by_id(self, id: uuid.UUID) -> Booking | None:
        row = self._conn.execute(f"{_SELECT} WHERE id = ?", (str(id),)).fetchone()
        return _to_booking(row) if row else None

    def arriving_on(self, day: date) -> list[Booking]:
        rows = self._conn.execute(f"{_SELECT} WHERE check_in = ?", (day.isoformat(),))
        return [_to_booking(r) for r in rows]

    def save(self, b: Booking) -> None:
        self._conn.execute(
            "INSERT INTO bookings (id, check_in, check_out, status) VALUES (?, ?, ?, ?) "
            "ON CONFLICT (id) DO UPDATE SET check_in = excluded.check_in, "
            "check_out = excluded.check_out, status = excluded.status",
            (
                str(b.id),
                b.period.check_in.isoformat(),
                b.period.check_out.isoformat(),
                b.status.value,
            ),
        )
