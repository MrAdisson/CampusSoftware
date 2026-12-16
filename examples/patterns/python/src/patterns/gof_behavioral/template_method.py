"""Template Method · Billetterie : importer les participants envoyés par un partenaire.

Les étapes et leur ordre sont fixes ; seule la lecture du fichier change.
"""

from abc import ABC, abstractmethod
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import final


@dataclass(frozen=True)
class Attendee:
    name: str
    email: str


@dataclass
class Report:
    accepted: list[Attendee] = field(default_factory=list)
    rejected: list[str] = field(default_factory=list)


def _validate(rows: list[Attendee]) -> Report:
    """L'étape fixe : écarte les adresses invalides et les doublons (casse ignorée)."""
    report, seen = Report(), set()
    for row in rows:
        email = row.email.strip().lower()
        if "@" not in email:
            report.rejected.append(f"{row.name} : adresse invalide")
        elif email in seen:
            report.rejected.append(f"{row.name} : doublon")
        else:
            seen.add(email)
            report.accepted.append(Attendee(row.name, email))
    return report


# #region classic
class AttendeeImport(ABC):
    @final  # vérifié par un outil de typage, pas à l'exécution
    def run(self, raw: str) -> Report:
        """LE template method : les étapes et leur ordre, écrits une seule fois."""
        rows = self._parse(raw)
        report = _validate(rows)  # étape fixe : invalides et doublons
        self._on_imported(report)
        return report

    @abstractmethod
    def _parse(self, raw: str) -> list[Attendee]:
        """Étape abstraite : chaque format doit la fournir."""

    def _on_imported(self, report: Report) -> None:
        """Hook : ne fait rien par défaut, on le redéfinit si besoin."""


class CsvImport(AttendeeImport):
    """Une ligne par participant : « nom;adresse »."""

    def _parse(self, raw: str) -> list[Attendee]:
        return parse_csv(raw)


class AddressBookImport(AttendeeImport):
    """Une liste copiée d'une messagerie : « Nom <adresse>, Nom <adresse> »."""

    def __init__(self, to_partner: list[str]) -> None:
        self._to_partner = to_partner

    def _parse(self, raw: str) -> list[Attendee]:
        return parse_address_book(raw)

    def _on_imported(self, report: Report) -> None:
        self._to_partner.extend(report.rejected)  # le partenaire corrigera


# #endregion classic


# #region pythonic
def import_attendees(raw: str, parse: Callable[[str], list[Attendee]]) -> Report:
    """Le même squelette ; ce qui varie est un paramètre."""
    return _validate(parse(raw))


def parse_csv(raw: str) -> list[Attendee]:
    lines = (line.partition(";") for line in raw.splitlines())
    return [Attendee(name, email) for name, _, email in lines]


def parse_address_book(raw: str) -> list[Attendee]:
    entries = (entry.rstrip(">").partition(" <") for entry in raw.split(", "))
    return [Attendee(name, email) for name, _, email in entries]


# import_attendees(raw, parse_csv)
# #endregion pythonic
