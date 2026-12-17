"""Tests du code de la fiche Repository, contre une vraie base SQLite en mémoire."""

import sqlite3
from datetime import date

from entity.booking import Booking, Status
from repository.booking_repository import SqliteBookingRepository
from value_object.stay_period import StayPeriod


def make_repo() -> SqliteBookingRepository:
    conn = sqlite3.connect(":memory:")
    conn.execute(
        "CREATE TABLE bookings (id TEXT PRIMARY KEY, check_in TEXT, check_out TEXT, status TEXT)"
    )
    return SqliteBookingRepository(conn)


def test_enregistrer_retrouver_mettre_a_jour():
    repo = make_repo()
    b = Booking(StayPeriod(date(2026, 7, 14), date(2026, 7, 17)))
    repo.save(b)
    found = repo.by_id(b.id)
    assert found == b and found is not b  # même identité, nouvelle instance
    assert found.period == b.period and found.status is Status.CONFIRMED
    b.cancel()
    repo.save(b)  # upsert
    assert repo.by_id(b.id).status is Status.CANCELLED


def test_arrivees_du_jour():
    repo = make_repo()
    a = Booking(StayPeriod(date(2026, 7, 14), date(2026, 7, 17)))
    repo.save(a)
    repo.save(Booking(StayPeriod(date(2026, 7, 15), date(2026, 7, 16))))
    assert repo.arriving_on(date(2026, 7, 14)) == [a]
