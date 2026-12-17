"""Tests du code de la fiche Unit of Work, contre SQLite."""

import sqlite3
from datetime import date

import pytest
from entity.booking import Booking
from unit_of_work.unit_of_work import SqliteUnitOfWork
from value_object.stay_period import StayPeriod


def make_uow(path: str) -> SqliteUnitOfWork:
    conn = sqlite3.connect(path)
    conn.execute(
        "CREATE TABLE IF NOT EXISTS bookings "
        "(id TEXT PRIMARY KEY, check_in TEXT, check_out TEXT, status TEXT)"
    )
    conn.commit()
    return SqliteUnitOfWork(conn)


def test_valide_a_la_sortie_annule_sur_exception(tmp_path):
    db = str(tmp_path / "hotel.db")
    kept = Booking(StayPeriod(date(2026, 7, 14), date(2026, 7, 17)))
    lost = Booking(StayPeriod(date(2026, 8, 1), date(2026, 8, 3)))

    with make_uow(db) as uow:
        uow.bookings.save(kept)

    with pytest.raises(RuntimeError), make_uow(db) as uow:
        uow.bookings.save(lost)
        raise RuntimeError("panne au milieu de l'opération")

    other = make_uow(db)  # une autre connexion ne voit que ce qui a été validé
    assert other.bookings.by_id(kept.id) == kept
    assert other.bookings.by_id(lost.id) is None
