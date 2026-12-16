"""Decorator · Billetterie : journal et nouvelles tentatives autour d'une passerelle.

Chaque décorateur a la MÊME interface que l'objet qu'il enveloppe.
"""

from typing import Any, Protocol


class PaymentGateway(Protocol):
    def charge(self, order_id: str, amount_cents: int) -> str: ...


class TransientError(Exception):
    """Une erreur qui vaut la peine de réessayer (délai dépassé, 503…)."""


class FlakyGateway:
    """Faux prestataire : échoue `failures` fois, puis réussit."""

    def __init__(self, failures: int) -> None:
        self.failures = failures

    def charge(self, order_id: str, amount_cents: int) -> str:
        if self.failures > 0:
            self.failures -= 1
            raise TransientError("timeout")
        return f"TX-{order_id}"

    def refund(self, reference: str) -> str:
        return f"remboursé {reference}"


# #region decorator
class Logging:
    """Décore `charge` ; tout le reste est transmis tel quel (`__getattr__`)."""

    def __init__(self, inner: PaymentGateway, log: list[str]) -> None:
        self._inner = inner
        self._log = log

    def charge(self, order_id: str, amount_cents: int) -> str:
        self._log.append(f"→ {order_id} {amount_cents}")
        try:
            reference = self._inner.charge(order_id, amount_cents)
        except Exception as error:
            self._log.append(f"✗ {error}")
            raise
        self._log.append(f"← {reference}")
        return reference

    def __getattr__(self, name: str) -> Any:
        # Appelé seulement pour ce que Logging ne définit pas (ex. refund).
        return getattr(self._inner, name)


class Retrying:
    """Réessaie sur erreur transitoire, puis délègue."""

    def __init__(self, inner: PaymentGateway, attempts: int = 3) -> None:
        self._inner = inner
        self._attempts = attempts

    def charge(self, order_id: str, amount_cents: int) -> str:
        for attempt in range(1, self._attempts + 1):
            try:
                return self._inner.charge(order_id, amount_cents)
            except TransientError:
                if attempt == self._attempts:
                    raise
        raise AssertionError("inaccessible")

    def __getattr__(self, name: str) -> Any:
        return getattr(self._inner, name)


# #endregion decorator


# #region stack
def build_gateway(provider: PaymentGateway, log: list[str]) -> PaymentGateway:
    """On empile à l'assemblage ; l'appelant ne voit qu'un PaymentGateway."""
    return Logging(Retrying(provider, 3), log)  # un seul log par paiement
    # Retrying(Logging(provider, log), 3)       # un log par TENTATIVE


# #endregion stack
