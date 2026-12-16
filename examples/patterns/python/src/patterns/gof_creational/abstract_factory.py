"""Abstract Factory · Billetterie : payer via un prestataire.

Chaque prestataire fournit une FAMILLE d'objets qui doivent aller ensemble.
(Prestataires fictifs, signatures simplifiées : seul le pattern compte ici.)
"""

from collections.abc import Callable
from dataclasses import dataclass

# #region pythonic
# Rhodes : pas de hiérarchie de fabriques en Python, des callables suffisent.
# Une « famille » est simplement un objet qui regroupe les callables qui vont ensemble.
MakeSession = Callable[[str, int], str]  # (commande, montant) → URL de paiement
Verify = Callable[[str, str], bool]  # (payload, signature) → valide ?


@dataclass(frozen=True)
class PaymentProvider:
    create_session: MakeSession
    verify_webhook: Verify


CARD = PaymentProvider(
    create_session=lambda order, amount: f"https://pay.card.example/{order}?amount={amount}",
    verify_webhook=lambda payload, sig: sig == f"card-v1:{len(payload)}",
)
TRANSFER = PaymentProvider(
    create_session=lambda order, amount: (
        f"https://bank.example/transfer?ref={order}&eur={amount // 100}"
    ),
    verify_webhook=lambda payload, sig: sig == f"bank:{payload[:8]}",
)


@dataclass
class Checkout:
    """Le client : il reçoit une famille complète, jamais des pièces dépareillées."""

    provider: PaymentProvider

    def start(self, order_id: str, amount: int) -> str:
        return self.provider.create_session(order_id, amount)

    def on_webhook(self, payload: str, signature: str) -> bool:
        return self.provider.verify_webhook(payload, signature)


# #endregion pythonic
