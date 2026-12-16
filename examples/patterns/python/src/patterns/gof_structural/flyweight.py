"""Flyweight · Billetterie : des dizaines de milliers de places, trois catégories.

L'état commun est partagé ; l'état propre (rang, numéro) reste dans chaque place.
"""

from dataclasses import dataclass


# #region flyweight
@dataclass(frozen=True, slots=True)
class SeatCategory:
    """Le poids mouche : état INTRINSÈQUE, partagé, donc immuable (frozen)."""

    name: str
    price_cents: int
    color: str

    def label(self, row: str, seat: int) -> str:
        """L'état EXTRINSÈQUE (rang, numéro) est fourni à chaque appel."""
        return f"{self.name} · rang {row}, place {seat} · {self.price_cents // 100} €"


class CategoryFactory:
    """Une fabrique et un dict : même clé → même objet. Pas besoin de toucher à __new__."""

    def __init__(self) -> None:
        self._pool: dict[tuple[str, int, str], SeatCategory] = {}

    def get(self, name: str, price_cents: int, color: str) -> SeatCategory:
        key = (name, price_cents, color)
        if key not in self._pool:
            self._pool[key] = SeatCategory(name, price_cents, color)
        return self._pool[key]

    def __len__(self) -> int:
        return len(self._pool)


# #endregion flyweight


# #region context
@dataclass(slots=True)
class Seat:
    """État propre + RÉFÉRENCE vers la catégorie. `slots` évite un dict par instance."""

    row: str
    number: int
    category: SeatCategory


def build_stadium(factory: CategoryFactory, rows: int, seats_per_row: int) -> list[Seat]:
    seats = []
    for r in range(rows):
        category = _category_of_row(factory, r)
        seats += [Seat(f"R{r + 1}", n, category) for n in range(1, seats_per_row + 1)]
    return seats


def _category_of_row(factory: CategoryFactory, row: int) -> SeatCategory:
    if row < 10:
        return factory.get("Carré or", 12000, "gold")
    if row < 40:
        return factory.get("Cat. 1", 6500, "red")
    return factory.get("Cat. 2", 3500, "blue")


# #endregion context
