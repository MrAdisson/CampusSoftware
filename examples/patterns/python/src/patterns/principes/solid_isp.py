"""Ségrégation des interfaces · Billetterie : le guichet vend et rembourse, le portique
à l'entrée ne fait que contrôler. Le même objet sert les deux.
"""

from __future__ import annotations

from typing import Protocol


# #region before
class TicketOffice(Protocol):
    """Une seule interface, calquée sur tout ce que sait faire le guichet."""

    def sell(self, event: str) -> str: ...
    def refund(self, code: str) -> None: ...
    def scan(self, code: str) -> bool: ...


def open_gate_before(office: TicketOffice, code: str) -> str:
    """Le portique ne contrôle que des billets, mais il dépend aussi de la vente."""
    return "ouvert" if office.scan(code) else "fermé"


# #endregion before


# #region clients
class TicketScanner(Protocol):
    """Ce dont le portique a besoin, écrit à côté du portique."""

    def scan(self, code: str) -> bool: ...


def open_gate(scanner: TicketScanner, code: str) -> str:
    return "ouvert" if scanner.scan(code) else "fermé"


class TicketDesk(Protocol):
    """Un échange rembourse puis revend : ce client a besoin des deux méthodes."""

    def sell(self, event: str) -> str: ...
    def refund(self, code: str) -> None: ...


def exchange(desk: TicketDesk, code: str, new_event: str) -> str:
    desk.refund(code)
    return desk.sell(new_event)


# #endregion clients


# #region office
class BoxOffice:
    """Une seule classe sert les deux clients, et ne cite aucune des interfaces."""

    def __init__(self) -> None:
        self._valid: set[str] = set()
        self._sold = 0

    def sell(self, event: str) -> str:
        self._sold += 1
        code = f"{event}-{self._sold}"
        self._valid.add(code)
        return code

    def refund(self, code: str) -> None:
        if code not in self._valid:
            raise ValueError(f"Billet non remboursable : {code}")
        self._valid.remove(code)

    def scan(self, code: str) -> bool:
        """Un billet ne passe qu'une fois."""
        known = code in self._valid
        self._valid.discard(code)
        return known


# #endregion office
