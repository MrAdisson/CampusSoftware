"""Tests du code de la fiche Transactional Outbox, contre SQLite."""

import json
import sqlite3

import pytest
from outbox.outbox import cancel_booking, relay


def make_db() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        "CREATE TABLE bookings (id TEXT PRIMARY KEY, status TEXT);"
        "CREATE TABLE outbox (id TEXT PRIMARY KEY, topic TEXT NOT NULL,"
        " payload TEXT NOT NULL, sent_at TEXT);"
        "INSERT INTO bookings VALUES ('bk1', 'confirmed');"
    )
    return conn


def test_la_modification_et_le_message_sont_atomiques():
    conn = make_db()
    conn.execute("DROP TABLE outbox")  # l'insertion du message va échouer
    with pytest.raises(sqlite3.OperationalError):
        cancel_booking(conn, "bk1")
    assert conn.execute("SELECT status FROM bookings").fetchone() == ("confirmed",)


def test_le_relais_publie_une_fois_puis_plus_rien():
    conn = make_db()
    cancel_booking(conn, "bk1")
    sent: list[tuple[str, str]] = []
    assert relay(conn, lambda topic, mid, payload: sent.append((topic, payload))) == 1
    assert sent == [("booking.cancelled", json.dumps({"booking_id": "bk1"}))]
    assert relay(conn, lambda *m: sent.append(m)) == 0


def test_panne_apres_publication_doublon_ignore_par_un_consommateur_idempotent():
    conn = make_db()
    cancel_booking(conn, "bk1")
    received: list[str] = []

    def crash_after_publish(topic: str, mid: str, payload: str) -> None:
        received.append(mid)
        raise RuntimeError("panne avant de marquer le message")

    with pytest.raises(RuntimeError):
        relay(conn, crash_after_publish)
    relay(conn, lambda topic, mid, payload: received.append(mid))
    assert len(received) == 2 and len(set(received)) == 1  # même message, deux fois
