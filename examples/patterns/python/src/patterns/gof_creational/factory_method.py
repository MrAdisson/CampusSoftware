"""Factory Method · Billetterie : émettre des billets dans le bon format (PDF, wallet…).

L'algorithme d'émission est commun ; seule la création du billet varie.
"""

import json
from abc import ABC, abstractmethod
from collections.abc import Callable
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class Seat:
    event_id: str
    row: str
    number: int
    holder: str


class Ticket(Protocol):
    format: str

    def render(self) -> str: ...


@dataclass(frozen=True)
class PdfTicket:
    seat: Seat
    format: str = "pdf"

    def render(self) -> str:
        s = self.seat
        return f"PDF · {s.event_id} · rang {s.row}, place {s.number} · {s.holder}"


@dataclass(frozen=True)
class WalletPass:
    seat: Seat
    format: str = "wallet"

    def render(self) -> str:
        s = self.seat
        return json.dumps({"event": s.event_id, "seat": f"{s.row}{s.number}"})


def _check(seats: list[Seat]) -> None:
    if not seats:
        raise ValueError("Aucune place à émettre")
    if len({s.event_id for s in seats}) > 1:
        raise ValueError("Une émission concerne un seul événement")


# #region pythonic
# En Python, une classe est déjà une factory : on l'appelle pour créer un objet.
# On passe donc simplement « ce qu'il faut appeler » (injection de dépendance).
TicketFactory = Callable[[Seat], Ticket]


@dataclass
class Issuer:
    make_ticket: TicketFactory = PdfTicket  # valeur par défaut, remplaçable

    def issue(self, seats: list[Seat]) -> list[Ticket]:
        _check(seats)
        return [self.make_ticket(seat) for seat in seats]


# Usage : Issuer() pour du PDF, Issuer(WalletPass) pour du wallet,
# Issuer(lambda seat: ...) pour un format ponctuel.
# #endregion pythonic


# #region classic
class TicketIssuer(ABC):
    """La forme GoF : une méthode abstraite que les sous-classes redéfinissent."""

    @abstractmethod
    def create_ticket(self, seat: Seat) -> Ticket: ...

    def issue(self, seats: list[Seat]) -> list[Ticket]:
        _check(seats)
        return [self.create_ticket(seat) for seat in seats]


class WalletIssuer(TicketIssuer):
    def create_ticket(self, seat: Seat) -> Ticket:
        return WalletPass(seat)


# #endregion classic
