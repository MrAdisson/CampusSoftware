# Généré depuis la fiche patterns/ddd/specification (bloc « booking_specs.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta


class Spec[T]:
    def __init__(self, test: Callable[[T], bool]) -> None:
        self._test = test

    def __call__(self, candidate: T) -> bool:
        return self._test(candidate)

    def __and__(self, other: "Spec[T]") -> "Spec[T]":
        return Spec(lambda c: self(c) and other(c))

    def __or__(self, other: "Spec[T]") -> "Spec[T]":
        return Spec(lambda c: self(c) or other(c))

    def __invert__(self) -> "Spec[T]":
        return Spec(lambda c: not self(c))


@dataclass(frozen=True)
class Booking:
    status: str
    rate: str
    check_in: datetime


confirmed = Spec[Booking](lambda b: b.status == "confirmed")
flexible_rate = Spec[Booking](lambda b: b.rate == "flexible")


def arrives_after(limit: datetime) -> Spec[Booking]:
    return Spec(lambda b: b.check_in >= limit)


def free_cancellation(now: datetime) -> Spec[Booking]:
    return confirmed & flexible_rate & arrives_after(now + timedelta(hours=48))
