"""State · Billetterie : une commande change de comportement selon son état.

en attente → payée → utilisée ; annuler donne « annulée » ou « remboursée ».
"""

from enum import StrEnum


class TransitionRefused(Exception):
    pass


# #region state
class OrderState:
    """Par défaut, tout est refusé : un état n'écrit que ce qu'il autorise."""

    name = ""

    def pay(self) -> "OrderState":
        raise self._refuse("paiement")

    def cancel(self) -> "OrderState":
        raise self._refuse("annulation")

    def scan(self) -> "OrderState":
        raise self._refuse("scan")

    def _refuse(self, action: str) -> TransitionRefused:
        return TransitionRefused(f"{action} impossible : commande {self.name}")


class Pending(OrderState):
    name = "en attente"

    def pay(self) -> OrderState:
        return Paid()

    def cancel(self) -> OrderState:
        return Cancelled()


class Paid(OrderState):
    name = "payée"

    def cancel(self) -> OrderState:
        return Refunded()  # annuler une commande payée = rembourser

    def scan(self) -> OrderState:
        return Used()


class Used(OrderState):
    name = "utilisée"


class Cancelled(OrderState):
    name = "annulée"


class Refunded(OrderState):
    name = "remboursée"


class Order:
    """Le contexte : il délègue à son état, puis le remplace par celui qui est renvoyé."""

    def __init__(self) -> None:
        self._state: OrderState = Pending()

    def pay(self) -> None:
        self._state = self._state.pay()

    def cancel(self) -> None:
        self._state = self._state.cancel()

    def scan(self) -> None:
        self._state = self._state.scan()

    @property
    def status(self) -> str:
        return self._state.name


# #endregion state


# #region table
class Status(StrEnum):
    PENDING = "pending"
    PAID = "paid"
    USED = "used"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class Action(StrEnum):
    PAY = "pay"
    CANCEL = "cancel"
    SCAN = "scan"


# Tout le cycle de vie se lit d'un coup d'œil. Absent de la table = interdit.
TRANSITIONS: dict[tuple[Status, Action], Status] = {
    (Status.PENDING, Action.PAY): Status.PAID,
    (Status.PENDING, Action.CANCEL): Status.CANCELLED,
    (Status.PAID, Action.CANCEL): Status.REFUNDED,
    (Status.PAID, Action.SCAN): Status.USED,
}


def next_status(status: Status, action: Action) -> Status:
    try:
        return TRANSITIONS[status, action]
    except KeyError:
        raise TransitionRefused(f"transition refusée : {action} depuis {status}") from None


# #endregion table
