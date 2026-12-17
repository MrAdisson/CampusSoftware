# Généré depuis la fiche patterns/enterprise/dto (bloc « booking_response.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass

from entity.booking import Booking


@dataclass(frozen=True)
class BookingResponse:
    id: str
    check_in: str
    check_out: str
    nights: int
    status: str

    @classmethod
    def from_booking(cls, b: Booking) -> "BookingResponse":
        return cls(
            id=str(b.id),
            check_in=b.period.check_in.isoformat(),
            check_out=b.period.check_out.isoformat(),
            nights=b.period.nights,
            status=b.status.value,
        )
