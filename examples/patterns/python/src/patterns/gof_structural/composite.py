"""Composite · Billetterie : un plan de salle est un arbre.

Salle → zones → rangs → sièges. Un siège et une zone se traitent pareil.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Protocol


# #region composite
class Area(Protocol):
    def capacity(self) -> int: ...
    def available(self) -> int: ...


@dataclass
class Seat:
    """La feuille."""

    label: str
    booked: bool = False

    def capacity(self) -> int:
        return 1

    def available(self) -> int:
        return 0 if self.booked else 1


@dataclass
class Section:
    """Le composite : mêmes méthodes que Seat, aucun isinstance nécessaire."""

    name: str
    children: list[Area] = field(default_factory=list)

    def capacity(self) -> int:
        return sum(child.capacity() for child in self.children)

    def available(self) -> int:
        return sum(child.available() for child in self.children)


# #endregion composite
