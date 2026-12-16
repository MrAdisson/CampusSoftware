"""Ouvert/fermé · Billetterie : vérifier une réservation avant de l'accepter.

Les règles changent d'un événement à l'autre, et il en arrive de nouvelles.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from dataclasses import dataclass
from enum import Enum, auto
from typing import assert_never


@dataclass(frozen=True)
class Booking:
    quantity: int
    buyer_age: int
    member: bool


# #region before
def refusals_before(booking: Booking, *, adults_only: bool) -> list[str]:
    """Chaque nouvelle règle rouvre cette fonction, pour tous les événements."""
    refusals = []
    if booking.quantity > 6:
        refusals.append("6 billets au maximum")
    if adults_only and booking.buyer_age < 18:
        refusals.append("Réservé aux 18 ans et plus")
    return refusals


# #endregion before

# #region after
# Le point d'extension : une règle renvoie un motif de refus, ou None.
BookingRule = Callable[[Booking], str | None]


def max_tickets(limit: int) -> BookingRule:
    return lambda b: f"{limit} billets au maximum" if b.quantity > limit else None


def min_age(age: int) -> BookingRule:
    return lambda b: f"Réservé aux {age} ans et plus" if b.buyer_age < age else None


def refusals(rules: Iterable[BookingRule], booking: Booking) -> list[str]:
    """Fermé : cette fonction ne change pas quand une règle s'ajoute."""
    return [reason for rule in rules if (reason := rule(booking)) is not None]


def members_only(booking: Booking) -> str | None:
    """Ajoutée plus tard, sans toucher au code au-dessus."""
    return None if booking.member else "Prévente réservée aux abonnés"


# #endregion after


# #region closed
class TicketStatus(Enum):
    """Trois états, fixés par le métier : ici, un match est plus simple."""

    VALID = auto()
    SCANNED = auto()
    CANCELLED = auto()


def gate_message(status: TicketStatus) -> str:
    match status:
        case TicketStatus.VALID:
            return "Entrée autorisée"
        case TicketStatus.SCANNED:
            return "Billet déjà utilisé"
        case TicketStatus.CANCELLED:
            return "Billet annulé"
        case _:
            assert_never(status)  # un état oublié est signalé par mypy ou pyright


# #endregion closed
