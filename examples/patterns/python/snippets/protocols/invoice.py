# Généré depuis la fiche patterns/idioms-python/protocols (bloc « invoice.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Iterable
from dataclasses import dataclass
from typing import Protocol


class Billable(Protocol):
    @property
    def label(self) -> str: ...

    def total_cents(self) -> int: ...


def invoice_total(lines: Iterable[Billable]) -> int:
    return sum(line.total_cents() for line in lines)


@dataclass(frozen=True)
class RoomNights:  # n'hérite de rien, n'importe pas Billable
    label: str
    rate_cents: int
    nights: int

    def total_cents(self) -> int:
        return self.rate_cents * self.nights


@dataclass(frozen=True)
class Minibar:
    label: str
    prices_cents: tuple[int, ...]

    def total_cents(self) -> int:
        return sum(self.prices_cents)
