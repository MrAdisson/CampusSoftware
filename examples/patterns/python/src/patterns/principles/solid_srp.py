"""Responsabilité unique · Billetterie : deux services lisent les mêmes billets.

La comptabilité verse sa part à l'organisateur, l'accueil prévoit l'affluence.
Les montants sont en centimes.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True)
class Ticket:
    price: int
    # late-cancelled : annulé trop tard pour être remboursé.
    status: Literal["valid", "cancelled", "late-cancelled"]


# #region before
@dataclass
class EventReport:
    tickets: list[Ticket]

    def payout(self) -> int:
        """Demandé par la comptabilité : la somme due à l'organisateur."""
        return sum(t.price for t in self._counted())

    def headcount(self) -> int:
        """Demandé par l'accueil : le nombre de personnes attendues."""
        return len(self._counted())

    # Modifié pour la comptabilité : une annulation tardive reste due.
    # L'accueil n'a rien demandé, mais son chiffre a changé aussi.
    def _counted(self) -> list[Ticket]:
        return [t for t in self.tickets if t.status != "cancelled"]


# #endregion before


# #region after
# #region payout
def payout(tickets: list[Ticket]) -> int:
    """Ne change que si la comptabilité le demande."""
    return sum(t.price for t in tickets if t.status != "cancelled")


# #endregion payout


# #region headcount
def headcount(tickets: list[Ticket]) -> int:
    """Ne change que si l'accueil le demande."""
    return sum(1 for t in tickets if t.status == "valid")


# #endregion headcount
# #endregion after
