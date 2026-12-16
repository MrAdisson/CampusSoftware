"""DRY · Billetterie : une règle écrite deux fois sans se ressembler (frais de service),
puis deux règles qui se ressemblent sans être la même (remboursement et échange).
"""

from collections.abc import Sequence
from dataclasses import dataclass
from typing import Literal


# #region duplicated
def cart_fees(prices: Sequence[int]) -> int:
    """Panier : 5 % de frais, arrondis billet par billet."""
    return sum(round(cents * 0.05) for cents in prices)


def invoice_fees(prices: Sequence[int]) -> int:
    """Facture, écrite par quelqu'un d'autre : un vingtième du total."""
    return round(sum(prices) / 20)


# #endregion duplicated


# #region single
def service_fees(prices: Sequence[int]) -> int:
    """La seule définition des frais : le taux, l'assiette ET l'arrondi."""
    return (sum(prices) * 5 + 50) // 100  # au centime le plus proche, 0,5 vers le haut


@dataclass(frozen=True)
class Invoice:
    subtotal: int
    fees: int

    @classmethod
    def of(cls, prices: Sequence[int]) -> "Invoice":
        return cls(sum(prices), service_fees(prices))

    @property
    def total(self) -> int:
        return self.subtotal + self.fees


def cart_total(prices: Sequence[int]) -> int:
    return Invoice.of(prices).total


# #endregion single


# #region flags
def can_change(
    kind: Literal["refund", "exchange"],
    days_before: int,
    event_cancelled: bool,  # ne sert qu'au remboursement
    is_member: bool,  # ne sert qu'à l'échange
) -> bool:
    """Deux règles réunies parce qu'elles disaient toutes deux « 14 jours avant »."""
    if kind == "refund" and event_cancelled:
        return True
    deadline = 2 if kind == "exchange" and is_member else 14
    return days_before >= deadline


# #endregion flags


# #region inlined
def can_refund(days_before: int, event_cancelled: bool) -> bool:
    return event_cancelled or days_before >= 14


def can_exchange(days_before: int, is_member: bool) -> bool:
    return days_before >= (2 if is_member else 14)


# #endregion inlined
