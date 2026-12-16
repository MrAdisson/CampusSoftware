"""Tell, Don't Ask · Billetterie : payer une commande avec une carte cadeau.

La carte couvre ce qu'elle peut ; le reste se paie autrement. Expirée, elle ne couvre rien.
"""

from dataclasses import dataclass
from datetime import date


# #region before
@dataclass
class OpenCard:
    balance_cents: int
    expires_on: date


def pay_online(card: OpenCard, total_cents: int, today: date) -> int:
    """Le site interroge la carte, décide, puis modifie son solde."""
    if today > card.expires_on:
        return 0
    covered = min(card.balance_cents, total_cents)
    card.balance_cents -= covered
    return covered


def pay_at_desk(card: OpenCard, total_cents: int) -> int:
    """Le guichet refait la même chose… et oublie l'expiration."""
    covered = min(card.balance_cents, total_cents)
    card.balance_cents -= covered
    return covered


# #endregion before


# #region after
class GiftCard:
    def __init__(self, balance_cents: int, expires_on: date) -> None:
        self._balance_cents = balance_cents
        self._expires_on = expires_on

    def redeem(self, total_cents: int, today: date) -> int:
        """On dit à la carte de payer. Elle applique ses règles et renvoie le montant couvert."""
        if today > self._expires_on:
            return 0
        covered = min(self._balance_cents, total_cents)
        self._balance_cents -= covered
        return covered

    @property
    def balance_cents(self) -> int:
        """Une question sans effet, pour l'affichage. Sans setter : lecture seule."""
        return self._balance_cents


# #endregion after


# #region ask
def balance_label(card: GiftCard) -> str:
    """Demander est normal ici : on affiche, on ne décide rien à la place de la carte."""
    return f"Solde : {card.balance_cents // 100}.{card.balance_cents % 100:02} €"


# #endregion ask
