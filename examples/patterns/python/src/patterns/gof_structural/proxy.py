"""Proxy · Billetterie : même interface que le vrai objet, et contrôle de l'accès à lui.

Deux variantes du GoF : protection (droits) et virtuel (création différée).
"""

from dataclasses import dataclass, field
from functools import cached_property
from typing import Literal, Protocol


# ── Proxy de protection ─────────────────────────────────────────────
class EventAdmin(Protocol):
    def cancel(self, event_id: str) -> str: ...


@dataclass
class RealEventAdmin:
    cancelled: list[str] = field(default_factory=list)

    def cancel(self, event_id: str) -> str:
        self.cancelled.append(event_id)
        return f"{event_id} annulé"


@dataclass(frozen=True)
class User:
    name: str
    role: Literal["organizer", "staff"]


# #region protection
class GuardedEventAdmin:
    """Même interface ; vérifie le droit, puis transmet (ou refuse)."""

    def __init__(self, real: EventAdmin, user: User) -> None:
        self._real = real
        self._user = user

    def cancel(self, event_id: str) -> str:
        if self._user.role != "organizer":
            raise PermissionError(f"{self._user.name} : accès refusé")
        return self._real.cancel(event_id)


# #endregion protection


# ── Proxy virtuel ───────────────────────────────────────────────────
class LoadedSeatMap:
    """Le vrai objet : coûteux à construire (gros fichier, appel réseau…)."""

    loads = 0

    def __init__(self, venue_id: str) -> None:
        LoadedSeatMap.loads += 1
        self._data = {"fosse": len(venue_id) * 100, "balcon": 80}

    def free(self, section: str) -> int:
        return self._data.get(section, 0)


# #region virtual
class LazySeatMap:
    """Même interface ; le vrai plan n'est créé qu'au premier accès."""

    def __init__(self, venue_id: str) -> None:
        self._venue_id = venue_id

    @cached_property
    def _real(self) -> LoadedSeatMap:  # calculé une fois, puis mémorisé
        return LoadedSeatMap(self._venue_id)

    def free(self, section: str) -> int:
        return self._real.free(section)


# #endregion virtual
