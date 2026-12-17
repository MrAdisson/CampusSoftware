"""Tests du code de la fiche Optimistic & Pessimistic Lock : la mise à jour perdue est détectée."""

import sqlite3

import pytest
from locking.optimistic_update import ConcurrentModification, update_dates


def test_le_second_enregistrement_est_refuse():
    conn = sqlite3.connect(":memory:")
    conn.execute(
        "CREATE TABLE bookings (id TEXT PRIMARY KEY, check_in TEXT, check_out TEXT, version INT)"
    )
    conn.execute("INSERT INTO bookings VALUES ('bk1', '2026-07-14', '2026-07-17', 7)")
    alice_version = bruno_version = 7  # les deux lisent la même version

    assert update_dates(conn, "bk1", "2026-07-15", "2026-07-18", alice_version) == 8
    with pytest.raises(ConcurrentModification):
        update_dates(conn, "bk1", "2026-07-14", "2026-07-17", bruno_version)

    row = conn.execute("SELECT check_in, version FROM bookings WHERE id = 'bk1'").fetchone()
    assert row == ("2026-07-15", 8)  # les dates d'Alice sont conservées
