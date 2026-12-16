"""Visitor · Billetterie : des opérations sur des lignes de commande de plusieurs types.

Billet, produit, don, frais : on ajoute la taxe, le reçu ou l'export sans modifier ces types.
Les taux de taxe sont FICTIFS : ils ne correspondent à aucune règle fiscale.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from functools import singledispatch
from typing import Protocol, assert_never

TICKET_PERCENT, MERCH_PERCENT, FEE_PERCENT = 4, 8, 12


def tax_of(amount: int, percent: int) -> int:
    """Montants en centimes, arrondis au centime inférieur."""
    return amount * percent // 100


# #region elements
class LineVisitor[R](Protocol):
    """Une méthode par type de ligne. R : ce que l'opération renvoie."""

    def visit_ticket(self, line: Ticket) -> R: ...
    def visit_merch(self, line: Merch) -> R: ...
    def visit_donation(self, line: Donation) -> R: ...
    def visit_fee(self, line: Fee) -> R: ...


@dataclass(frozen=True)
class Ticket:
    event: str
    amount: int

    def accept[R](self, visitor: LineVisitor[R]) -> R:
        return visitor.visit_ticket(self)  # « je suis un billet »


@dataclass(frozen=True)
class Merch:
    product: str
    amount: int

    def accept[R](self, visitor: LineVisitor[R]) -> R:
        return visitor.visit_merch(self)


@dataclass(frozen=True)
class Donation:
    amount: int

    def accept[R](self, visitor: LineVisitor[R]) -> R:
        return visitor.visit_donation(self)


@dataclass(frozen=True)
class Fee:
    amount: int

    def accept[R](self, visitor: LineVisitor[R]) -> R:
        return visitor.visit_fee(self)


type OrderLine = Ticket | Merch | Donation | Fee
# #endregion elements


# #region visitors
class TaxVisitor:
    """Une opération = un visiteur. Les classes de lignes ne changent pas."""

    def visit_ticket(self, line: Ticket) -> int:
        return tax_of(line.amount, TICKET_PERCENT)

    def visit_merch(self, line: Merch) -> int:
        return tax_of(line.amount, MERCH_PERCENT)

    def visit_donation(self, line: Donation) -> int:
        return 0  # un don n'est pas taxé (règle fictive)

    def visit_fee(self, line: Fee) -> int:
        return tax_of(line.amount, FEE_PERCENT)


class ReceiptVisitor:
    def visit_ticket(self, line: Ticket) -> str:
        return f"Billet {line.event}"

    def visit_merch(self, line: Merch) -> str:
        return f"Boutique : {line.product}"

    def visit_donation(self, line: Donation) -> str:
        return "Don, merci !"

    def visit_fee(self, line: Fee) -> str:
        return "Frais de service"


def visit_all[R](lines: Iterable[OrderLine], visitor: LineVisitor[R]) -> list[R]:
    """Le parcours ne connaît ni les types de lignes, ni l'opération."""
    return [line.accept(visitor) for line in lines]


# #endregion visitors


# #region modern
def tax(line: OrderLine) -> int:
    """Une opération = une fonction. Les classes n'ont plus besoin de `accept`."""
    match line:
        case Ticket(amount=amount):
            return tax_of(amount, TICKET_PERCENT)
        case Merch(amount=amount):
            return tax_of(amount, MERCH_PERCENT)
        case Donation():
            return 0
        case Fee(amount=amount):
            return tax_of(amount, FEE_PERCENT)
        case _:
            assert_never(line)  # signalé par mypy ou pyright si un type est oublié


def account(line: OrderLine) -> str:
    """Une opération de plus : le compte où ranger la ligne à l'export."""
    match line:
        case Ticket():
            return "billetterie"
        case Merch():
            return "boutique"
        case Donation():
            return "dons"
        case Fee():
            return "services"
        case _:
            assert_never(line)


# #endregion modern


# #region singledispatch
@singledispatch
def receipt(line: object) -> str:
    """Appelée quand aucun type ne correspond : mieux vaut échouer clairement."""
    raise TypeError(f"Type de ligne inconnu : {type(line).__name__}")


@receipt.register
def _(line: Ticket) -> str:
    return f"Billet {line.event}"


@receipt.register
def _(line: Merch) -> str:
    return f"Boutique : {line.product}"


# Un autre module peut enregistrer ses propres types, sans toucher à ce fichier.
receipt.register(Donation, lambda line: "Don, merci !")
receipt.register(Fee, lambda line: "Frais de service")
# #endregion singledispatch
