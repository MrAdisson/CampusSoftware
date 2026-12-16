"""Strategy · Billetterie : calculer le total d'une réservation selon un tarif.

Les montants sont en centimes (int) pour éviter les erreurs d'arrondi.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Protocol

# #region functional
# En Python, la stratégie la plus idiomatique est une simple fonction (Norvig, 1996) :
# les fonctions sont des objets de première classe, inutile de créer une classe.
Pricing = Callable[[int, int], int]


def standard(unit_price: int, quantity: int) -> int:
    return unit_price * quantity


def early_bird(unit_price: int, quantity: int) -> int:
    return round(unit_price * quantity * 0.8)


def group(min_size: int, discount: float) -> Pricing:
    """Stratégie paramétrée : une fonction qui fabrique une fonction (closure)."""

    def pricing(unit_price: int, quantity: int) -> int:
        gross = unit_price * quantity
        return round(gross * (1 - discount)) if quantity >= min_size else gross

    return pricing


@dataclass
class Checkout:
    """Le contexte : il reçoit n'importe quel callable qui respecte la signature."""

    pricing: Pricing

    def total(self, unit_price: int, quantity: int) -> int:
        return self.pricing(unit_price, quantity)


# #endregion functional


# #region classic
# Forme « classique » : utile si la stratégie a un état, plusieurs méthodes,
# ou doit être introspectable. Protocol = typage structurel, pas d'héritage imposé.
class PricingStrategy(Protocol):
    name: str

    def total(self, unit_price: int, quantity: int) -> int: ...


@dataclass(frozen=True)
class SeasonPass:
    """Abonnement : les N premiers billets sont inclus."""

    included: int
    name: str = "season-pass"

    def total(self, unit_price: int, quantity: int) -> int:
        return unit_price * max(0, quantity - self.included)


def checkout_total(strategy: PricingStrategy, unit_price: int, quantity: int) -> int:
    return strategy.total(unit_price, quantity)


# #endregion classic
