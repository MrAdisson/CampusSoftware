"""Memento · Billetterie : le brouillon d'une configuration de salle, avec points de restauration.

Le brouillon prend lui-même la photo de son état. L'historique garde les photos, sans les lire.
"""

import copy
from collections.abc import Mapping
from dataclasses import dataclass, field, replace
from types import MappingProxyType


# #region originator
@dataclass(frozen=True)
class _RoomState:
    """Jamais modifié sur place : chaque changement crée un nouvel état."""

    prices: Mapping[str, int] = field(default_factory=lambda: MappingProxyType({}))
    blocked: frozenset[str] = frozenset()


@dataclass(frozen=True)
class Snapshot:
    """La photo. Le `_` dit « ne pas lire hors de RoomDraft » : c'est une convention."""

    label: str
    _state: _RoomState = field(repr=False)


class RoomDraft:
    def __init__(self) -> None:
        self._state = _RoomState()

    @property
    def prices(self) -> Mapping[str, int]:
        return self._state.prices

    @property
    def blocked(self) -> frozenset[str]:
        return self._state.blocked

    def _set_prices(self, prices: dict[str, int]) -> None:
        self._state = replace(self._state, prices=MappingProxyType(prices))

    def set_price(self, zone: str, cents: int) -> None:
        self._set_prices({**self.prices, zone: cents})

    def block_seat(self, seat: str) -> None:
        self._state = replace(self._state, blocked=self.blocked | {seat})

    def raise_prices(self, percent: int) -> None:
        """Arrondi à l'euro supérieur : aucun calcul ne permet de retrouver les anciens prix."""
        self._set_prices(
            {
                zone: -(-cents * (100 + percent) // 10_000) * 100
                for zone, cents in self.prices.items()
            }
        )

    def save(self, label: str) -> Snapshot:
        return Snapshot(label, self._state)

    def restore(self, snapshot: Snapshot) -> None:
        self._state = snapshot._state


# #endregion originator


# #region caretaker
class RestorePoints:
    """Le gardien : il sait quand sauver et quand revenir, pas ce que contient une photo."""

    def __init__(self, draft: RoomDraft, limit: int = 20) -> None:
        self._draft, self._limit = draft, limit
        self._points: list[Snapshot] = []

    def save(self, label: str) -> None:
        self._points.append(self._draft.save(label))
        if len(self._points) > self._limit:
            self._points.pop(0)  # la plus ancienne est oubliée

    def undo(self) -> str | None:
        if not self._points:
            return None
        point = self._points.pop()
        self._draft.restore(point)
        return point.label

    @property
    def labels(self) -> list[str]:
        return [p.label for p in self._points]


# #endregion caretaker


# #region shallow
@dataclass
class MutableRoom:
    name: str
    prices: dict[str, int]


def shallow_photo() -> MutableRoom:
    """Le piège : `copy.copy` copie le nom, mais partage le dictionnaire des prix."""
    draft = MutableRoom("Grande salle", {"balcon": 2990})
    photo = copy.copy(draft)  # copy.deepcopy copierait aussi le dictionnaire
    draft.name = "Petite salle"
    draft.prices["balcon"] = 3300
    return photo  # le nom est l'ancien, mais le prix est le nouveau


# #endregion shallow
