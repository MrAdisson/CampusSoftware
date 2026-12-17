"""Tests du code de la fiche CQRS : la vue de lecture se construit, et se reconstruit, à partir des événements."""

import sqlite3

from cqrs.arrivals_projection import arrivals_on, project

EVENTS = [
    {
        "type": "BookingConfirmed",
        "booking_id": "b1",
        "check_in": "2026-07-14",
        "guest_name": "Durand",
    },
    {
        "type": "BookingConfirmed",
        "booking_id": "b2",
        "check_in": "2026-07-14",
        "guest_name": "Abadie",
    },
    {
        "type": "BookingConfirmed",
        "booking_id": "b3",
        "check_in": "2026-07-15",
        "guest_name": "Petit",
    },
    {"type": "DepositPaid", "booking_id": "b1"},
    {"type": "RoomAssigned", "booking_id": "b1", "room": "204"},
    {"type": "BookingCancelled", "booking_id": "b2"},
]


def fresh_view() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.execute(
        "CREATE TABLE arrivals_view (booking_id TEXT PRIMARY KEY, check_in TEXT,"
        " guest_name TEXT, room TEXT, paid INT)"
    )
    return conn


def test_projection_puis_lecture_en_une_requete():
    conn = fresh_view()
    for event in EVENTS:
        project(conn, event)
    assert arrivals_on(conn, "2026-07-14") == [("Durand", "204", 1)]


def test_vue_corrompue_videe_puis_rejouee():
    conn = fresh_view()
    for event in EVENTS:
        project(conn, event)
    before = arrivals_on(conn, "2026-07-14")
    conn.execute("UPDATE arrivals_view SET paid = 0")  # la vue est corrompue
    assert arrivals_on(conn, "2026-07-14") != before
    conn.execute("DELETE FROM arrivals_view")  # on la vide…
    for event in EVENTS:  # …et on rejoue les événements
        project(conn, event)
    assert arrivals_on(conn, "2026-07-14") == before
