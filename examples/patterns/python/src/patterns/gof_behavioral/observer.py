"""Observer · Billetterie : quand le stock change, les abonnés sont prévenus.

Le stock ne connaît ni la liste d'attente ni le badge « Complet ».
"""

from collections.abc import Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class StockChange:
    event_id: str
    available: int


Listener = Callable[[StockChange], None]


# #region subject
class EventStock:
    """Le sujet : il garde ses abonnés et les prévient à chaque changement."""

    def __init__(self, event_id: str, available: int) -> None:
        self.event_id = event_id
        self._available = available
        self._listeners: list[Listener] = []

    def subscribe(self, listener: Listener) -> Callable[[], None]:
        """Renvoie la fonction de désabonnement : l'oublier, c'est une fuite mémoire."""
        self._listeners.append(listener)
        return lambda: self._listeners.remove(listener)

    def sell(self, quantity: int) -> None:
        if quantity > self._available:
            raise ValueError("stock insuffisant")
        self._available -= quantity
        self._notify()

    def release(self, quantity: int) -> None:
        self._available += quantity
        self._notify()

    def _notify(self) -> None:
        change = StockChange(self.event_id, self._available)
        for listener in list(self._listeners):  # copie : on peut se désabonner pendant l'envoi
            listener(change)


# #endregion subject


# #region observers
class SoldOutBadge:
    def __init__(self) -> None:
        self.visible = False

    def __call__(self, change: StockChange) -> None:
        self.visible = change.available == 0


class Waitlist:
    def __init__(self, emails: list[str]) -> None:
        self._emails = list(emails)
        self.sent: list[str] = []

    def __call__(self, change: StockChange) -> None:
        if change.available == 0 or not self._emails:
            return
        self.sent += [f"{e} : des places pour {change.event_id}" for e in self._emails]
        self._emails.clear()


# #endregion observers
