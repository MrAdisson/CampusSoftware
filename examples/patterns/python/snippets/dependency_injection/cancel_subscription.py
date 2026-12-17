# Généré depuis la fiche patterns/modern/dependency-injection (bloc « cancel_subscription.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass, replace
from typing import Protocol


@dataclass(frozen=True)
class Subscription:
    id: str
    email: str
    status: str = "active"


class Subscriptions(Protocol):
    def find(self, id: str) -> Subscription: ...
    def save(self, sub: Subscription) -> None: ...


class Mailer(Protocol):
    def send(self, to: str, template: str) -> None: ...


class CancelSubscription:
    def __init__(self, subscriptions: Subscriptions, mailer: Mailer) -> None:
        self._subscriptions = subscriptions
        self._mailer = mailer

    def run(self, id: str) -> None:
        sub = self._subscriptions.find(id)
        self._subscriptions.save(replace(sub, status="cancelled"))
        self._mailer.send(sub.email, "subscription-cancelled")
