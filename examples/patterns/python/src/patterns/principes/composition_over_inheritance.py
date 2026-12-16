"""Composition plutôt qu'héritage · Billetterie : compter les scans à l'entrée d'une salle.

Un billet scanné deux fois compte pour deux scans, mais pour une seule entrée.
"""

from collections.abc import Callable, Iterable, Sequence
from functools import reduce
from typing import Protocol


# #region contract
class TicketRegister(Protocol):
    def add(self, code: str) -> None: ...
    def add_all(self, codes: Sequence[str]) -> None: ...
    def __len__(self) -> int: ...


# #endregion contract


class SimpleRegister:
    """`add_all` passe par `add` : un détail interne, que rien n'annonce à l'extérieur."""

    def __init__(self) -> None:
        self._codes: set[str] = set()

    def add(self, code: str) -> None:
        self._codes.add(code)

    def add_all(self, codes: Sequence[str]) -> None:
        for code in codes:
            self.add(code)

    def __len__(self) -> int:
        return len(self._codes)


class BulkRegister:
    """Même contrat, autre détail interne : `add_all` ne passe pas par `add`."""

    def __init__(self) -> None:
        self._codes: set[str] = set()

    def add(self, code: str) -> None:
        self._codes.add(code)

    def add_all(self, codes: Sequence[str]) -> None:
        self._codes.update(codes)

    def __len__(self) -> int:
        return len(self._codes)


# #region inheritance
class CountingByInheritance(SimpleRegister):
    """Fragile : le résultat dépend de la façon dont la classe de base écrit `add_all`."""

    def __init__(self) -> None:
        super().__init__()
        self.scans = 0

    def add(self, code: str) -> None:
        self.scans += 1
        super().add(code)

    def add_all(self, codes: Sequence[str]) -> None:
        self.scans += len(codes)
        super().add_all(codes)  # rappelle self.add() : chaque billet compte deux fois


# #endregion inheritance


# #region composition
class CountingRegister:
    """Solide : on contient un registre, quel qu'il soit, et on lui délègue le travail."""

    def __init__(self, inner: TicketRegister) -> None:
        self._inner = inner
        self.scans = 0

    def add(self, code: str) -> None:
        self.scans += 1
        self._inner.add(code)

    def add_all(self, codes: Sequence[str]) -> None:
        self.scans += len(codes)
        self._inner.add_all(codes)  # s'il appelle add(), c'est le sien, pas le nôtre

    def __len__(self) -> int:
        return len(self._inner)


# #endregion composition


# #region functions
# Une règle de prix est une fonction : des centimes vers des centimes.
type PriceRule = Callable[[int], int]


def student(cents: int) -> int:
    return cents * 80 // 100


def early_bird(cents: int) -> int:
    return cents - 500


def service_fee(cents: int) -> int:
    return cents + 150


def price_of(base_cents: int, rules: Iterable[PriceRule]) -> int:
    """Les règles s'appliquent dans l'ordre de la liste."""
    return reduce(lambda cents, rule: rule(cents), rules, base_cents)


# #endregion functions


# #region mixin
class CountingMixin:
    """Un mixin reste de l'héritage : `super().add` vise la classe suivante dans le MRO."""

    scans = 0

    def add(self, code: str) -> None:
        self.scans += 1
        super().add(code)


class CountedSimple(CountingMixin, SimpleRegister):
    """`add_all` passe par `add` : compte juste."""


class CountedBulk(CountingMixin, BulkRegister):
    """`add_all` n'y passe pas : ne compte rien."""


# #endregion mixin
