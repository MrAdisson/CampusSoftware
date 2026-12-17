"""Inversion des dépendances : le détail, qui importe la règle métier."""

from __future__ import annotations

# #region detail
from dataclasses import dataclass, field

from patterns.principles.solid_dip import Booking  # le détail connaît la règle


@dataclass
class SmtpReminders:
    smtp: SmtpClient

    def remind(self, booking: Booking) -> None:
        self.smtp.send(booking.email, "C’est demain !", f"<p>À demain : {booking.event}</p>")


# #endregion detail


@dataclass
class SmtpClient:
    """Tient lieu de bibliothèque d'envoi : garde les messages au lieu de les envoyer."""

    sent: list[tuple[str, str, str]] = field(default_factory=list)

    def send(self, to: str, subject: str, html: str) -> None:
        self.sent.append((to, subject, html))
