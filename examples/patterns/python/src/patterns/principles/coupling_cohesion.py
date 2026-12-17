"""Couplage · Billetterie : un fichier de billets lu par le tourniquet.

La billetterie exporte les billets, le tourniquet refuse ceux qui sont déjà scannés.
"""

import csv
from dataclasses import dataclass
from enum import Enum


# #region before
def admitted_before(file: str) -> list[str]:
    """Le tourniquet connaît la POSITION du statut et le SENS du chiffre 2."""
    rows = [line.split(";") for line in file.splitlines()[1:]]
    return [columns[0] for columns in rows if columns[2] != "2"]


# #endregion before


# #region after
class Status(Enum):
    VALID = "1"
    ALREADY_SCANNED = "2"


@dataclass(frozen=True)
class Ticket:
    code: str
    status: Status


def read_tickets(file: str) -> list[Ticket]:
    """Le seul endroit qui connaît le format : colonnes par leur nom, chiffres traduits."""
    rows = csv.DictReader(file.splitlines(), delimiter=";")
    return [Ticket(row["code"], Status(row["status"])) for row in rows]


def admitted(tickets: list[Ticket]) -> list[str]:
    """Le tourniquet ne dépend plus que de noms."""
    return [ticket.code for ticket in tickets if ticket.status is Status.VALID]


# #endregion after
