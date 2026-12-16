"""Mediator · Billetterie : l'écran de choix des places.

Le filtre, le plan, le compteur et le bouton ne se connaissent pas : chacun signale ce qui
lui arrive, et l'écran (le médiateur) décide de ce que cela change pour les autres.
"""

from collections.abc import Callable
from dataclasses import dataclass
from typing import Literal, assert_never

Category = Literal["gold", "silver"]


@dataclass(frozen=True)
class Seat:
    id: str
    category: Category
    price_cents: int


# #region colleagues
@dataclass(frozen=True)
class CategoryChosen:
    category: Category


@dataclass(frozen=True)
class SelectionChanged:
    pass


@dataclass(frozen=True)
class BookClicked:
    pass


# Tout ce qu'un composant peut signaler. Il ne sait pas ce que cela va déclencher.
ScreenEvent = CategoryChosen | SelectionChanged | BookClicked
Notify = Callable[[ScreenEvent], None]


class CategoryFilter:
    def __init__(self, notify: Notify) -> None:
        self._notify = notify

    def choose(self, category: Category) -> None:
        self._notify(CategoryChosen(category))


class SeatMap:
    def __init__(self, seats: list[Seat], notify: Notify) -> None:
        self._seats, self._notify = seats, notify
        self.visible: list[Seat] = []
        self.selection: list[Seat] = []

    def click(self, seat_id: str) -> None:
        """Action de l'utilisateur : elle est signalée."""
        seat = next((s for s in self.visible if s.id == seat_id), None)
        if seat is None:
            return
        if seat in self.selection:
            self.selection.remove(seat)
        else:
            self.selection.append(seat)
        self._notify(SelectionChanged())

    def show(self, category: Category) -> None:
        """Ordre du médiateur : il n'est pas signalé, sinon les appels tourneraient en rond."""
        self.visible = [s for s in self._seats if s.category == category]
        self.selection = []


class Counter:
    def __init__(self) -> None:
        self.count = 0
        self.total_cents = 0

    def show(self, selection: list[Seat]) -> None:
        self.count = len(selection)
        self.total_cents = sum(s.price_cents for s in selection)


class BookButton:
    def __init__(self, notify: Notify) -> None:
        self._notify = notify
        self.enabled = False

    def click(self) -> None:
        if self.enabled:
            self._notify(BookClicked())


# #endregion colleagues


# #region mediator
MAX_SEATS = 4


class SeatPicker:
    """Le médiateur : le seul à connaître tous les composants, et les règles qui les lient."""

    def __init__(self, seats: list[Seat], on_book: Callable[[list[str]], None]) -> None:
        self.filter = CategoryFilter(self._react)
        self.map = SeatMap(seats, self._react)
        self.counter = Counter()
        self.button = BookButton(self._react)
        self._on_book = on_book
        self.map.show("gold")

    def _react(self, event: ScreenEvent) -> None:
        match event:
            case CategoryChosen(category):
                self.map.show(category)  # une réservation = une seule catégorie
                self._refresh()
            case SelectionChanged():
                self._refresh()
            case BookClicked():
                self._on_book([s.id for s in self.map.selection])
            case _:
                assert_never(event)

    def _refresh(self) -> None:
        selection = self.map.selection
        self.counter.show(selection)
        self.button.enabled = 1 <= len(selection) <= MAX_SEATS


# #endregion mediator
