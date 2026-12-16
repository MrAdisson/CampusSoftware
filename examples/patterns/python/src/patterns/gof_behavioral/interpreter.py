"""Interpreter · Billetterie : les règles de promotion sont des phrases d'un petit langage.

Par exemple : quantité >= 10 et catégorie = "or". Chaque phrase est un arbre d'expressions,
et « interpréter » l'arbre sur une commande répond vrai ou faux.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from collections.abc import Iterable
from dataclasses import dataclass
from enum import Enum


@dataclass(frozen=True)
class Order:
    """Le contexte : ce que les règles ont le droit de lire. Montants en centimes."""

    quantity: int
    total_cents: int
    category: str


# #region expressions
class Rule(ABC):
    """L'expression abstraite. Les opérateurs &, | et ~ construisent l'arbre."""

    @abstractmethod
    def interpret(self, order: Order) -> bool: ...

    def __and__(self, other: Rule) -> Rule:
        return And(self, other)

    def __or__(self, other: Rule) -> Rule:
        return Or(self, other)

    def __invert__(self) -> Rule:
        return Not(self)


class Field(Enum):
    """Liste fermée : un champ absent d'ici n'est pas lisible par une règle."""

    QUANTITY = "quantity"
    TOTAL_CENTS = "total_cents"


# Expressions terminales : elles lisent la commande.
@dataclass(frozen=True)
class AtLeast(Rule):
    field: Field
    min: int

    def interpret(self, order: Order) -> bool:
        return getattr(order, self.field.value) >= self.min


@dataclass(frozen=True)
class CategoryIs(Rule):
    category: str

    def interpret(self, order: Order) -> bool:
        return order.category == self.category


# Expressions composées : elles contiennent d'autres règles.
@dataclass(frozen=True)
class And(Rule):
    left: Rule
    right: Rule

    def interpret(self, order: Order) -> bool:
        return self.left.interpret(order) and self.right.interpret(order)


@dataclass(frozen=True)
class Or(Rule):
    left: Rule
    right: Rule

    def interpret(self, order: Order) -> bool:
        return self.left.interpret(order) or self.right.interpret(order)


@dataclass(frozen=True)
class Not(Rule):
    rule: Rule

    def interpret(self, order: Order) -> bool:
        return not self.rule.interpret(order)


# #endregion expressions


# #region client
@dataclass(frozen=True)
class Promo:
    percent: int
    rule: Rule


# quantité >= 10 et catégorie = "or"
GOLD_GROUP = AtLeast(Field.QUANTITY, 10) & CategoryIs("or")


def best_percent(promos: Iterable[Promo], order: Order) -> int:
    """La meilleure remise applicable. Ajouter une promotion n'ajoute pas de code."""
    return max((p.percent for p in promos if p.rule.interpret(order)), default=0)


# #endregion client
