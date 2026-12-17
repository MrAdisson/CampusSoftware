# Généré depuis la fiche patterns/ddd/domain-service (bloc « quote_stay.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass
from enum import Enum
from typing import Protocol

from value_object.stay_period import StayPeriod


class LoyaltyTier(Enum):
    STANDARD = 0
    SILVER = 5
    GOLD = 10


class RatePlan(Protocol):
    def total_for(self, stay: StayPeriod) -> int: ...


@dataclass(frozen=True)
class Quote:
    subtotal_cents: int
    discount_cents: int
    tax_cents: int

    @property
    def total_cents(self) -> int:
        return self.subtotal_cents - self.discount_cents + self.tax_cents


def quote_stay(
    stay: StayPeriod,
    plan: RatePlan,
    tier: LoyaltyTier,
    tourist_tax_cents_per_adult_night: int,
    adults: int,
) -> Quote:
    subtotal = plan.total_for(stay)
    discount = subtotal * tier.value // 100
    tax = tourist_tax_cents_per_adult_night * adults * stay.nights
    return Quote(subtotal, discount, tax)
