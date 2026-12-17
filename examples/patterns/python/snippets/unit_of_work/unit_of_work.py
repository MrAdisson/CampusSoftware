# Généré depuis la fiche patterns/enterprise/unit-of-work (bloc « unit_of_work.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import sqlite3
from typing import Self

from repository.booking_repository import SqliteBookingRepository


class SqliteUnitOfWork:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn
        self.bookings = SqliteBookingRepository(conn)

    def __enter__(self) -> Self:
        return self

    def __exit__(self, exc_type: object, exc: object, tb: object) -> None:
        if exc_type is None:
            self._conn.commit()
        else:
            self._conn.rollback()
