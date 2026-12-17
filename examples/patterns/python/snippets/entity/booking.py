# Généré depuis la fiche patterns/ddd/entity (bloc « booking.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import uuid
from dataclasses import dataclass, field
from enum import Enum

from value_object.stay_period import StayPeriod


class Status(Enum):
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"


@dataclass(eq=False)  # pas d'égalité générée sur tous les champs
class Booking:
    period: StayPeriod
    status: Status = Status.CONFIRMED
    id: uuid.UUID = field(default_factory=uuid.uuid4)

    def reschedule(self, period: StayPeriod) -> None:
        if self.status is Status.CANCELLED:
            raise ValueError(f"réservation {self.id} annulée")
        self.period = period

    def cancel(self) -> None:
        self.status = Status.CANCELLED

    def __eq__(self, other: object) -> bool:
        return isinstance(other, Booking) and self.id == other.id

    def __hash__(self) -> int:
        return hash(self.id)
