"""Séparation des préoccupations · Billetterie : un devis de groupe.

Demandé depuis le terminal du guichet (« rock-25 12 »). Dès 10 billets : 10 % de remise.
"""

from collections.abc import Callable
from dataclasses import dataclass
from functools import wraps


# #region before
def quote_before(text: str, journal: list[str]) -> str:
    """Lire la demande, calculer, mettre en forme, tracer : quatre préoccupations mêlées."""
    match text.split(" "):
        case [event_id, count] if count.isdecimal() and int(count) >= 1:
            quantity = int(count)
            cents = quantity * 4500
            if quantity >= 10:
                cents -= cents // 10
            output = f"{quantity} billets {event_id} : {cents // 100}.{cents % 100:02} €"
        case _:
            output = "demande illisible"
    journal.append(f"{text} → {output}")
    return output


# #endregion before


# #region crosscutting
type Command = Callable[[str], str]


def audited(journal: list[str]) -> Callable[[Command], Command]:
    """Le journal enveloppe n'importe quelle commande, qui n'en sait rien."""

    def decorate(command: Command) -> Command:
        @wraps(command)
        def wrapper(text: str) -> str:
            output = command(text)
            journal.append(f"{text} → {output}")
            return output

        return wrapper

    return decorate


# Usage : @audited(journal) au-dessus de la fonction, ou handle = audited(journal)(quote)
# #endregion crosscutting


# #region after
@dataclass(frozen=True)
class GroupRequest:
    event_id: str
    quantity: int


def parse_request(text: str) -> GroupRequest | None:
    """Entrée : du texte à une demande valide."""
    match text.split(" "):
        case [event_id, count] if count.isdecimal() and int(count) >= 1:
            return GroupRequest(event_id, int(count))
        case _:
            return None


def group_price_cents(quantity: int) -> int:
    """Métier : la règle de prix, testable sans texte ni journal."""
    cents = quantity * 4500
    return cents - cents // 10 if quantity >= 10 else cents


def render_quote(request: GroupRequest, cents: int) -> str:
    """Sortie : la mise en forme."""
    return f"{request.quantity} billets {request.event_id} : {cents // 100}.{cents % 100:02} €"


def quote(text: str) -> str:
    """L'assemblage : le seul endroit qui connaît les trois."""
    request = parse_request(text)
    if request is None:
        return "demande illisible"
    return render_quote(request, group_price_cents(request.quantity))


# #endregion after
