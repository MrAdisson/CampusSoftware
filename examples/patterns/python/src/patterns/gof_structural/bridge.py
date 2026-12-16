"""Bridge · Billetterie : types de notification × canaux d'envoi.

Deux hiérarchies séparées, reliées par une référence : 2 + 2 classes au lieu de 2 × 2.
"""

from abc import ABC, abstractmethod
from typing import Protocol


# #region implementation
class Channel(Protocol):
    """Côté « implémentation » : ce qu'un canal sait faire, en primitives simples."""

    max_length: int

    def deliver(self, to: str, text: str) -> str: ...


class EmailChannel:
    max_length = 10_000

    def deliver(self, to: str, text: str) -> str:
        return f"email → {to} : {text}"


class SmsChannel:
    max_length = 40

    def deliver(self, to: str, text: str) -> str:
        return f"sms → {to} : {text}"


# #endregion implementation


# #region abstraction
class Notification(ABC):
    """Côté « abstraction » : ce qu'on veut dire. Elle tient le pont vers un canal."""

    def __init__(self, channel: Channel) -> None:
        self.channel = channel

    @abstractmethod
    def render(self) -> str: ...

    def send(self, to: str) -> str:
        text, limit = self.render(), self.channel.max_length
        fitted = text if len(text) <= limit else text[: limit - 1] + "…"
        return self.channel.deliver(to, fitted)


class OrderConfirmation(Notification):
    def __init__(self, channel: Channel, order_id: str, tickets: int) -> None:
        super().__init__(channel)
        self.order_id, self.tickets = order_id, tickets

    def render(self) -> str:
        return (
            f"Commande {self.order_id} confirmée : {self.tickets} billet(s). "
            "Présentez le QR code à l'entrée."
        )


class EventReminder(Notification):
    def __init__(self, channel: Channel, event_name: str, hours_before: int) -> None:
        super().__init__(channel)
        self.event_name, self.hours_before = event_name, hours_before

    def render(self) -> str:
        return f"{self.event_name} commence dans {self.hours_before} h."


# #endregion abstraction
