"""Inversion des dépendances · Billetterie : rappeler un événement la veille.

Ce fichier est la règle métier. Il ne connaît aucun moyen d'envoi.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from typing import Protocol


# #region policy
@dataclass(frozen=True)
class Booking:
    email: str
    event: str
    days_left: int


class ReminderSender(Protocol):
    """Déclaré ici, par celui qui en a besoin, et avec ses mots."""

    def remind(self, booking: Booking) -> None: ...


def send_reminders(bookings: Iterable[Booking], sender: ReminderSender) -> None:
    """La règle : un rappel, la veille."""
    for booking in bookings:
        if booking.days_left == 1:
            sender.remind(booking)


# #endregion policy
