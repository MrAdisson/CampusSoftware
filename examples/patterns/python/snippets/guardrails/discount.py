# Généré depuis la fiche ai/quality/guardrails (bloc « discount.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass, replace

MAX_PERCENT = 10


@dataclass(frozen=True)
class Booking:
    id: str
    guest_id: str
    discount: int = 0


class Refused(Exception):
    """Le message est rendu au modèle, qui l'explique à la personne."""


def apply_discount(booking: Booking, percent: int, signed_in_guest: str) -> Booking:
    if booking.guest_id != signed_in_guest:  # vient de la session, jamais du modèle
        raise Refused("cette réservation appartient à quelqu'un d'autre")
    if not 0 < percent <= MAX_PERCENT:
        raise Refused(f"une remise va de 1 à {MAX_PERCENT} %")
    if booking.discount:
        raise Refused("une remise est déjà appliquée")
    return replace(booking, discount=percent)
