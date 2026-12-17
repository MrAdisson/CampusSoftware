"""Substitution de Liskov · Billetterie : des contingents de places interchangeables.

Le contrat ne tient pas dans les types : il est dans la docstring, et dans un test.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


# #region contract
class SeatPool(Protocol):
    def remaining(self) -> int:
        """Places restantes."""

    def bookable(self) -> int:
        """Le plus grand nombre de places qu'une commande peut prendre."""

    def reserve(self, n: int) -> None:
        """Si 1 ≤ n ≤ bookable() : réussit, et remaining() baisse de n."""


@dataclass
class RoomPool:
    free: int

    def remaining(self) -> int:
        return self.free

    def bookable(self) -> int:
        return self.free

    def reserve(self, n: int) -> None:
        if not 1 <= n <= self.free:
            raise ValueError(f"{n} places impossibles")
        self.free -= n


def book_group(pool: SeatPool, size: int) -> bool:
    """Écrit pour n'importe quel contingent, d'après le contrat."""
    if not 1 <= size <= pool.bookable():
        return False
    pool.reserve(size)  # ne peut pas échouer, dit le contrat
    return True


# #endregion contract


# #region broken
@dataclass
class BrokenClubPool:
    """Bien typé, mais exige plus que le contrat : 4 places au plus, sans le dire."""

    room: RoomPool

    def remaining(self) -> int:
        return self.room.remaining()

    def bookable(self) -> int:
        return self.room.bookable()  # promet 10 places…

    def reserve(self, n: int) -> None:
        if n > 4:
            raise ValueError("4 places au maximum")  # … et refuse la 5e
        self.room.reserve(n)


# #endregion broken


# #region fixed
@dataclass
class ClubPool:
    """La même limite, annoncée par le contrat : l'appelant n'a pas de surprise."""

    room: RoomPool

    def remaining(self) -> int:
        return self.room.remaining()

    def bookable(self) -> int:
        return min(4, self.room.bookable())

    def reserve(self, n: int) -> None:
        if n > self.bookable():
            raise ValueError(f"{n} places impossibles")
        self.room.reserve(n)


# #endregion fixed
