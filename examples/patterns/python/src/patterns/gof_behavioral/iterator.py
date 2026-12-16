"""Iterator · Billetterie : parcourir toutes les commandes d'une API paginée, une par une.

L'appelant ne voit pas les pages ; elles ne sont chargées qu'au besoin.
"""

from collections import deque
from collections.abc import Iterator
from dataclasses import dataclass


@dataclass
class Page:
    items: list[str]
    next: int | None


class OrdersApi:
    """Fausse API paginée : compte les appels pour vérifier la paresse."""

    def __init__(self, total: int, page_size: int) -> None:
        self.total, self.page_size, self.calls = total, page_size, 0

    def page(self, index: int) -> Page:
        self.calls += 1
        start = index * self.page_size
        end = min(start + self.page_size, self.total)
        items = [f"o-{i + 1}" for i in range(start, end)]
        return Page(items, index + 1 if end < self.total else None)


# #region classic
class OrderIterator:
    """Le protocole à la main : __iter__ renvoie l'itérateur, __next__ l'élément suivant."""

    def __init__(self, api: OrdersApi) -> None:
        self._api = api
        self._buffer: deque[str] = deque()
        self._next_page: int | None = 0

    def __iter__(self) -> "OrderIterator":
        return self

    def __next__(self) -> str:
        while not self._buffer and self._next_page is not None:
            page = self._api.page(self._next_page)  # chargé seulement si le tampon est vide
            self._buffer.extend(page.items)
            self._next_page = page.next
        if not self._buffer:
            raise StopIteration
        return self._buffer.popleft()


# #endregion classic


# #region pythonic
def all_orders(api: OrdersApi) -> Iterator[str]:
    """Un générateur : Python écrit __next__ et garde l'état entre deux `yield`."""
    index: int | None = 0
    while index is not None:
        page = api.page(index)
        yield from page.items
        index = page.next


# #endregion pythonic
