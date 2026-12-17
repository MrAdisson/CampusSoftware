"""Tests for the code of the Idempotent Consumer page, against SQLite."""

import sqlite3
from pathlib import Path

import pytest
from idempotent_consumer import loyalty
from idempotent_consumer.loyalty import on_stay_completed

SCHEMA = (Path(loyalty.__file__).parent / "inbox.sql").read_text(encoding="utf-8")


@pytest.fixture
def conn() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.executescript(SCHEMA + "CREATE TABLE customers (id TEXT PRIMARY KEY, points INT);")
    conn.execute("INSERT INTO customers VALUES ('alice', 0)")
    conn.commit()
    return conn


def points(conn: sqlite3.Connection) -> int:
    return conn.execute("SELECT points FROM customers WHERE id = 'alice'").fetchone()[0]


def test_a_duplicate_has_no_effect(conn):
    assert on_stay_completed(conn, "7f3a", "alice", 120) is True
    assert on_stay_completed(conn, "7f3a", "alice", 120) is False
    assert points(conn) == 120


def test_a_different_message_counts(conn):
    on_stay_completed(conn, "7f3a", "alice", 120)
    on_stay_completed(conn, "91bc", "alice", 80)
    assert points(conn) == 200


def test_if_the_effect_fails_the_record_disappears_and_the_retry_works(conn):
    conn.execute("ALTER TABLE customers RENAME TO away")
    with pytest.raises(sqlite3.OperationalError):
        on_stay_completed(conn, "7f3a", "alice", 120)
    assert conn.execute("SELECT count(*) FROM inbox").fetchone() == (0,)

    conn.execute("ALTER TABLE away RENAME TO customers")
    assert on_stay_completed(conn, "7f3a", "alice", 120) is True
    assert points(conn) == 120


def test_another_consumer_does_not_block_this_one(conn):
    with conn:
        conn.execute("INSERT INTO inbox (consumer, message_id) VALUES ('housekeeping', '7f3a')")
    assert on_stay_completed(conn, "7f3a", "alice", 120) is True
