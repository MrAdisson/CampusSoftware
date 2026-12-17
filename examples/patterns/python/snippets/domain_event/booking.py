# Généré depuis la fiche patterns/ddd/domain-event (bloc « booking.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass, field
from datetime import datetime


@dataclass(frozen=True)
class BookingCancelled:
    booking_id: str
    room_id: str
    occurred_at: datetime


@dataclass(eq=False)
class Booking:
    id: str
    room_id: str
    cancelled: bool = False
    _events: list[BookingCancelled] = field(default_factory=list, repr=False)

    def cancel(self, now: datetime) -> None:
        if self.cancelled:
            return
        self.cancelled = True
        self._events.append(BookingCancelled(self.id, self.room_id, now))

    def pull_events(self) -> list[BookingCancelled]:
        events, self._events = self._events, []
        return events
