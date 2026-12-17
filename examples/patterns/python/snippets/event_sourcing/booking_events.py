# Généré depuis la fiche system/data/event-sourcing (bloc « booking_events.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class BookingState:
    check_in: str = ""
    check_out: str = ""
    deposit_cents: int = 0
    cancelled: bool = False


def apply(state: BookingState, event: dict) -> BookingState:
    match event["type"]:
        case "BookingConfirmed" | "BookingRescheduled":
            return replace(state, check_in=event["check_in"], check_out=event["check_out"])
        case "DepositPaid":
            return replace(state, deposit_cents=state.deposit_cents + event["amount_cents"])
        case "BookingCancelled":
            return replace(state, cancelled=True)
        case _:
            return state  # un événement inconnu de cette version : ignoré, pas une erreur


def current_state(events: list[dict]) -> BookingState:
    state = BookingState()
    for event in events:
        state = apply(state, event)
    return state


class ConcurrencyConflict(Exception):
    pass


class InMemoryEventStore:
    def __init__(self) -> None:
        self._streams: dict[str, list[dict]] = {}

    def read(self, stream: str) -> list[dict]:
        return list(self._streams.get(stream, []))

    def append(self, stream: str, event: dict, expected_version: int) -> None:
        events = self._streams.setdefault(stream, [])
        if len(events) != expected_version:
            raise ConcurrencyConflict(
                f"{stream} : version {len(events)}, attendue {expected_version}"
            )
        events.append(event)
