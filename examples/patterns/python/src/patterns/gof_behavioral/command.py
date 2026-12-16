"""Command · Billetterie : chaque action sur le panier devient un objet (exécuter + annuler).

L'historique les exécute, les garde et les annule, sans savoir ce qu'elles font.
"""

from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Protocol


@dataclass
class Cart:
    """Le récepteur : l'objet métier sur lequel les commandes agissent."""

    lines: dict[str, int] = field(default_factory=dict)
    discount_percent: int = 0

    def add(self, event_id: str, quantity: int) -> None:
        self.lines[event_id] = self.lines.get(event_id, 0) + quantity

    def remove(self, event_id: str, quantity: int) -> None:
        left = self.lines.get(event_id, 0) - quantity
        if left > 0:
            self.lines[event_id] = left
        else:
            self.lines.pop(event_id, None)


# #region command
class Command(Protocol):
    label: str

    def execute(self) -> None: ...
    def undo(self) -> None: ...


class AddTickets:
    def __init__(self, cart: Cart, event_id: str, quantity: int) -> None:
        self._cart, self._event_id, self._quantity = cart, event_id, quantity
        self.label = f"ajouter {quantity} × {event_id}"

    def execute(self) -> None:
        self._cart.add(self._event_id, self._quantity)

    def undo(self) -> None:
        self._cart.remove(self._event_id, self._quantity)


class ApplyPromo:
    def __init__(self, cart: Cart, percent: int) -> None:
        self._cart, self._percent = cart, percent
        self._previous = 0  # l'état nécessaire pour annuler, gardé par la commande
        self.label = f"promo {percent} %"

    def execute(self) -> None:
        self._previous = self._cart.discount_percent
        self._cart.discount_percent = self._percent

    def undo(self) -> None:
        self._cart.discount_percent = self._previous


# #endregion command


# #region invoker
class History:
    """L'invocateur : il exécute, garde l'historique et annule."""

    def __init__(self) -> None:
        self._done: list[Command] = []

    def run(self, command: Command) -> None:
        command.execute()
        self._done.append(command)

    def undo(self) -> str | None:
        if not self._done:
            return None
        command = self._done.pop()
        command.undo()
        return command.label

    @property
    def labels(self) -> list[str]:
        return [c.label for c in self._done]


# #endregion invoker


# #region functional
Undo = Callable[[], None]


def add_tickets(cart: Cart, event_id: str, quantity: int) -> Callable[[], Undo]:
    """Variante fonctionnelle : la commande agit et renvoie sa propre annulation."""

    def run() -> Undo:
        cart.add(event_id, quantity)
        return lambda: cart.remove(event_id, quantity)

    return run


# #endregion functional
