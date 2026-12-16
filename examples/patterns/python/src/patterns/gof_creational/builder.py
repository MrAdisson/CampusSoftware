"""Builder · Billetterie : créer la fiche d'un événement (lieu, date, capacité, tarifs…).

En Python, les arguments nommés et les valeurs par défaut rendent le Builder
de Bloch inutile (Rhodes). On garde ses deux bénéfices : un objet immuable,
validé à la création.
"""

from dataclasses import dataclass, field, replace
from datetime import datetime


class InvalidEvent(ValueError):
    pass


# #region pythonic
@dataclass(frozen=True, kw_only=True)
class PriceTier:
    name: str
    price: int  # centimes


@dataclass(frozen=True, kw_only=True)
class EventListing:
    title: str
    venue: str
    starts_at: datetime
    capacity: int
    tiers: tuple[PriceTier, ...]
    min_age: int = 0
    tags: tuple[str, ...] = field(default=())

    def __post_init__(self) -> None:
        # La validation a lieu à la création : un objet invalide ne peut pas exister.
        if self.capacity <= 0:
            raise InvalidEvent("La capacité doit être positive")
        if not self.tiers:
            raise InvalidEvent("Il faut au moins un tarif")


# Usage : chaque argument est nommé, l'ordre n'a pas d'importance.
#   jazz = EventListing(title="Jazz", venue="Grande Halle", starts_at=date,
#                       capacity=300, tiers=(PriceTier(name="standard", price=4500),))
# Une variante se crée par copie modifiée, sans builder :
#   late = replace(jazz, title="Jazz, séance de 22 h", min_age=18)
# #endregion pythonic

__all__ = ["EventListing", "InvalidEvent", "PriceTier", "replace"]
