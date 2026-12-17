"""Idempotence · Billetterie : un paiement rejoué avec la même clé ne débite qu'une fois.

Le `KeyStore` en mémoire tient le rôle d'une table dont la clé est unique.
"""

from dataclasses import dataclass
from threading import Lock
from typing import Protocol


@dataclass(frozen=True)
class PaymentRequest:
    order_id: str
    amount_cents: int


@dataclass(frozen=True)
class Payment:
    id: str
    amount_cents: int


class Gateway(Protocol):
    """Le prestataire de paiement. Lui aussi reçoit la clé, et reconnaît donc un rejeu."""

    def charge(self, key: str, request: PaymentRequest) -> Payment: ...


# #region outcome
@dataclass(frozen=True)
class Paid:
    payment: Payment


@dataclass(frozen=True)
class InProgress:
    """HTTP 409 : la première requête tourne encore."""


@dataclass(frozen=True)
class Mismatch:
    """HTTP 422 : même clé, autre contenu."""


type Outcome = Paid | InProgress | Mismatch
# #endregion outcome


@dataclass
class Row:
    request: PaymentRequest
    running: bool = True
    payment: Payment | None = None


# #region keys
class KeyStore:
    def __init__(self) -> None:
        self._rows: dict[str, Row] = {}
        self._lock = Lock()

    def claim(self, key: str, request: PaymentRequest) -> Outcome | None:
        """Réserve la clé. `None` : elle est à nous, il faut exécuter l'opération."""
        with self._lock:  # lire puis écrire : un seul geste
            row = self._rows.get(key)
            if row is None:
                self._rows[key] = Row(request)
                return None
            if row.request != request:
                return Mismatch()
            if row.payment is not None:
                return Paid(row.payment)
            if row.running:
                return InProgress()
            row.running = True  # tentative précédente interrompue : on la reprend
            return None

    def complete(self, key: str, payment: Payment) -> None:
        with self._lock:
            self._rows[key].payment = payment

    def release(self, key: str) -> None:
        with self._lock:
            self._rows[key].running = False


# #endregion keys


# #region charge
class PaymentApi:
    def __init__(self, keys: KeyStore, gateway: Gateway) -> None:
        self._keys, self._gateway = keys, gateway

    def charge(self, key: str, request: PaymentRequest) -> Outcome:
        known = self._keys.claim(key, request)  # AVANT l'effet, jamais après
        if known is not None:
            return known
        try:
            payment = self._gateway.charge(key, request)
            self._keys.complete(key, payment)
            return Paid(payment)
        except Exception:
            # A-t-on débité ? On ne sait pas. Reprendre est sans danger
            # seulement parce que le prestataire reçoit la même clé.
            self._keys.release(key)
            raise


# #endregion charge
