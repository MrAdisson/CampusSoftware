# Généré depuis la fiche system/communication/anti-corruption-layer (bloc « pms_reservations.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import re
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from datetime import date
from typing import Any

_STATUS = {"CNF": "confirmed", "CXL": "cancelled", "NS": "no-show"}


@dataclass(frozen=True)
class Reservation:
    reference: str
    status: str
    check_in: date
    check_out: date
    last_name: str
    first_name: str
    total_cents: int


def translate(raw: dict[str, str]) -> Reservation:
    status = _STATUS.get(raw["STAT"])
    if status is None:
        raise ValueError(f"statut PMS inconnu : {raw['STAT']}")
    last_name, _, first_name = re.sub(r"\s+(M|MME|MLLE)$", "", raw["GUEST"]).partition("/")
    euros, _, cents = raw["AMT"].partition(".")
    return Reservation(
        reference=raw["RES_NO"],
        status=status,
        check_in=date(int(raw["ARR"][:4]), int(raw["ARR"][4:6]), int(raw["ARR"][6:])),
        check_out=date(int(raw["DEP"][:4]), int(raw["DEP"][4:6]), int(raw["DEP"][6:])),
        last_name=last_name,
        first_name=first_name,
        total_cents=int(euros) * 100 + int(cents.ljust(2, "0")),
    )


class PmsReservations:
    def __init__(self, get: Callable[[str], Awaitable[Any]]) -> None:
        self._get = get

    async def by_reference(self, reference: str) -> Reservation:
        return translate(await self._get(f"/api/res?no={reference}"))
