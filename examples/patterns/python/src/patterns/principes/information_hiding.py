"""Masquage d'information · Billetterie : une rangée de places numérotées à partir de 1.

La décision à cacher : comment on retient les places vendues.
"""


# #region leaky
class LeakyRow:
    """Le champ a son « _ », mais la propriété livre la décision : case 0 = place 1."""

    def __init__(self, size: int) -> None:
        self._sold = [False] * size

    @property
    def sold(self) -> list[bool]:
        return self._sold


def is_free_from_outside(row: LeakyRow, seat: int) -> bool:
    """Chez l'appelant : la liste et son décalage d'indice font partie du contrat."""
    return not row.sold[seat - 1]


# #endregion leaky


# #region hidden
class SeatRow:
    """Première décision : un ensemble des places vendues. Aucune méthode ne le laisse voir."""

    def __init__(self, size: int) -> None:
        self._size = size
        self._sold: set[int] = set()

    def is_free(self, seat: int) -> bool:
        return 1 <= seat <= self._size and seat not in self._sold

    def sell(self, seat: int) -> bool:
        """Renvoie False si la place n'existe pas ou est déjà vendue."""
        if not self.is_free(seat):
            return False
        self._sold.add(seat)
        return True

    def free_count(self) -> int:
        return self._size - len(self._sold)


# #endregion hidden


# #region swapped
class CompactSeatRow:
    """La décision change (un bit par place) ; mêmes méthodes, donc mêmes appelants."""

    def __init__(self, size: int) -> None:
        self._size = size
        self._sold = 0

    def is_free(self, seat: int) -> bool:
        return 1 <= seat <= self._size and not self._sold >> seat & 1

    def sell(self, seat: int) -> bool:
        if not self.is_free(seat):
            return False
        self._sold |= 1 << seat
        return True

    def free_count(self) -> int:
        return self._size - self._sold.bit_count()


# #endregion swapped
