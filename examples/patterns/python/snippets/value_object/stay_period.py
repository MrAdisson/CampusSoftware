# Généré depuis la fiche patterns/ddd/value-object (bloc « stay_period.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass, replace
from datetime import date, timedelta


@dataclass(frozen=True)
class StayPeriod:
    check_in: date
    check_out: date

    def __post_init__(self) -> None:
        if self.check_out <= self.check_in:
            raise ValueError(f"séjour vide : {self.check_in} → {self.check_out}")

    @property
    def nights(self) -> int:
        return (self.check_out - self.check_in).days

    def overlaps(self, other: "StayPeriod") -> bool:
        return self.check_in < other.check_out and other.check_in < self.check_out

    def extended_by(self, nights: int) -> "StayPeriod":
        return replace(self, check_out=self.check_out + timedelta(days=nights))
