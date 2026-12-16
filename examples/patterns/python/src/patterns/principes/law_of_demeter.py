"""Loi de Déméter · Billetterie : envoyer le rappel d'un événement à l'acheteur.

Un comité d'entreprise désigne un contact, qui doit recevoir les messages à sa place.
"""

from dataclasses import dataclass


# #region before
@dataclass
class Contact:
    email: str


@dataclass
class OpenCustomer:
    contact: Contact
    delegate: "OpenCustomer | None" = None


@dataclass
class OpenOrder:
    event_id: str
    customer: OpenCustomer


def reminder_before(order: OpenOrder) -> str:
    """Trois objets traversés. Qui pense au contact désigné ? Chaque appelant doit y penser."""
    return f"{order.customer.contact.email} : rappel pour {order.event_id}"


# #endregion before


# #region after
class Customer:
    def __init__(self, email: str, delegate: "Customer | None" = None) -> None:
        self._email = email
        self._delegate = delegate

    @property
    def notification_email(self) -> str:
        """Le client sait qui doit recevoir ses messages."""
        return self._delegate.notification_email if self._delegate else self._email


class Order:
    def __init__(self, event_id: str, customer: Customer) -> None:
        self.event_id = event_id
        self._customer = customer

    @property
    def notification_email(self) -> str:
        return self._customer.notification_email


def reminder(order: Order) -> str:
    """Un seul interlocuteur : la commande reçue en paramètre."""
    return f"{order.notification_email} : rappel pour {order.event_id}"


# #endregion after


# #region allowed
@dataclass(frozen=True)
class Ticket:
    seat: str
    cancelled: bool


def seat_list(tickets: list[Ticket]) -> str:
    """Lire les champs d'un billet, une simple donnée, n'est pas une violation."""
    return ", ".join(ticket.seat for ticket in tickets if not ticket.cancelled)


# #endregion allowed
