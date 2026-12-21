# Généré depuis la fiche patterns/modern/result-type (bloc « gift_card.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class Ok[T]:
    value: T


@dataclass(frozen=True)
class Err[E]:
    error: E


type Result[T, E] = Ok[T] | Err[E]


@dataclass(frozen=True)
class GiftCard:
    code: str
    balance: int  # en centimes
    expires_on: date


@dataclass(frozen=True)
class UnknownCode: ...


@dataclass(frozen=True)
class Expired:
    on: date


@dataclass(frozen=True)
class InsufficientBalance:
    missing: int


type GiftCardError = UnknownCode | Expired | InsufficientBalance


def pay(
    cards: list[GiftCard],
    code: str,
    amount: int,
    today: date,
) -> Result[int, GiftCardError]:
    card = next((c for c in cards if c.code == code), None)
    if card is None:
        return Err(UnknownCode())
    if today > card.expires_on:
        return Err(Expired(card.expires_on))
    if card.balance < amount:
        return Err(InsufficientBalance(amount - card.balance))
    return Ok(card.balance - amount)
