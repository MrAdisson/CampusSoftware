"""Adapter · Billetterie : brancher un SDK de paiement existant derrière NOTRE interface.

Le SDK (fictif) parle en euros sous forme de texte et renvoie des codes maison.
"""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class Paid:
    reference: str


@dataclass(frozen=True)
class Declined:
    reason: str


class PaymentGateway(Protocol):
    """L'interface cible : un Protocol, donc aucun héritage n'est exigé."""

    def charge(self, order_id: str, amount_cents: int) -> Paid | Declined: ...


class LegacyPayClient:
    """Le SDK existant : on ne le modifie pas."""

    def make_payment(self, amount_euros: str, ref: str) -> dict[str, object]:
        if float(amount_euros) > 1000:
            return {"code": 51}
        return {"code": 0, "txn": f"TX-{ref}"}


# #region adapter
DECLINE_REASONS = {51: "plafond dépassé", 54: "carte expirée"}


class LegacyPayAdapter:
    """Implémente PaymentGateway (structurellement) et traduit vers le SDK."""

    def __init__(self, client: LegacyPayClient) -> None:
        self._client = client

    def charge(self, order_id: str, amount_cents: int) -> Paid | Declined:
        euros = f"{amount_cents / 100:.2f}"  # centimes → "90.00"
        response = self._client.make_payment(euros, order_id)
        code = response["code"]
        if code == 0:
            return Paid(str(response["txn"]))
        return Declined(DECLINE_REASONS.get(code, f"code {code}"))  # type: ignore[arg-type]


# #endregion adapter
