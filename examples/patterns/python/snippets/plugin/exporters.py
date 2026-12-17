# Généré depuis la fiche patterns/modern/plugin (bloc « exporters.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Iterable
from importlib.metadata import EntryPoint, entry_points
from typing import Protocol


class Exporter(Protocol):
    def export(self, entries: list[tuple[str, int]]) -> str: ...


def installed() -> Iterable[EntryPoint]:
    return entry_points(group="hotel.exporters")


def load_exporter(name: str, available: Iterable[EntryPoint] | None = None) -> Exporter:
    found = {ep.name: ep for ep in (installed() if available is None else available)}
    if name not in found:
        raise LookupError(f"format inconnu : {name} (installés : {sorted(found)})")
    return found[name].load()()  # importe le module, puis crée l'exporteur
