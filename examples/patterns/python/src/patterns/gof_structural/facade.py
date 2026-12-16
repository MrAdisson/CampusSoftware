"""Facade · Billetterie : une opération buy() devant quatre sous-systèmes.

Stock, paiement, émission des billets et e-mail ont chacun leur interface.
"""

from dataclasses import dataclass, field
from itertools import count


# Les sous-systèmes (simplifiés ici).
@dataclass
class Inventory:
    seats_left: int
    unit_price_cents: int

    def hold(self, quantity: int) -> bool:
        if quantity > self.seats_left:
            return False
        self.seats_left -= quantity
        return True

    def release(self, quantity: int) -> None:
        self.seats_left += quantity


@dataclass
class Payments:
    limit_cents: int

    def charge(self, amount_cents: int) -> str | None:
        """Une référence, ou None si refusé."""
        return f"TX-{amount_cents}" if amount_cents <= self.limit_cents else None


@dataclass
class Tickets:
    _next: count = field(default_factory=lambda: count(1))

    def issue(self, event_id: str, quantity: int) -> list[str]:
        return [f"{event_id}-{next(self._next)}" for _ in range(quantity)]


@dataclass
class Mailer:
    sent: list[str] = field(default_factory=list)

    def send(self, to: str, body: str) -> None:
        self.sent.append(f"{to} : {body}")


# #region facade
@dataclass(frozen=True)
class Done:
    tickets: list[str]


@dataclass(frozen=True)
class Failed:
    reason: str


class Checkout:
    """Une opération : l'ordre des étapes et la remise en stock en cas d'échec."""

    def __init__(
        self, inventory: Inventory, payments: Payments, tickets: Tickets, mailer: Mailer
    ) -> None:
        self._inventory = inventory
        self._payments = payments
        self._tickets = tickets
        self._mailer = mailer

    def buy(self, event_id: str, quantity: int, email: str) -> Done | Failed:
        if not self._inventory.hold(quantity):
            return Failed("complet")

        amount = quantity * self._inventory.unit_price_cents
        if self._payments.charge(amount) is None:
            self._inventory.release(quantity)  # ne pas garder des places non payées
            return Failed("paiement refusé")

        codes = self._tickets.issue(event_id, quantity)
        self._mailer.send(email, f"Vos billets : {', '.join(codes)}")
        return Done(codes)


# #endregion facade
