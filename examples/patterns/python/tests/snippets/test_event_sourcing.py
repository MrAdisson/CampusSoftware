"""Tests du code de la fiche Event Sourcing."""

import pytest
from event_sourcing.booking_events import (
    BookingState,
    ConcurrencyConflict,
    InMemoryEventStore,
    current_state,
)

HISTORY = [
    {"type": "BookingConfirmed", "check_in": "2026-07-14", "check_out": "2026-07-17"},
    {"type": "BookingRescheduled", "check_in": "2026-07-15", "check_out": "2026-07-18"},
    {"type": "DepositPaid", "amount_cents": 12_000},
    {"type": "GuestNoteAdded", "note": "oreiller ferme"},  # inconnu de cette version
    {"type": "BookingCancelled"},
]


def test_etat_calcule_en_rejouant():
    assert current_state(HISTORY) == BookingState("2026-07-15", "2026-07-18", 12_000, True)
    assert current_state(HISTORY[:2]).check_in == "2026-07-15"  # l'état à une date passée
    assert current_state([]) == BookingState()


def test_ajout_avec_version_attendue():
    store = InMemoryEventStore()
    store.append("booking-42", HISTORY[0], expected_version=0)
    events = store.read("booking-42")
    store.append("booking-42", HISTORY[1], expected_version=len(events))
    with pytest.raises(ConcurrencyConflict):
        store.append("booking-42", HISTORY[2], expected_version=1)  # version périmée
    assert len(store.read("booking-42")) == 2
