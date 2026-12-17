"""Tests du code de la fiche Dependency Injection."""

from dependency_injection.cancel_subscription import CancelSubscription, Subscription


class InMemorySubscriptions:
    def __init__(self) -> None:
        self.saved: list[Subscription] = []

    def find(self, id: str) -> Subscription:
        return Subscription(id, "ada@example.com")

    def save(self, sub: Subscription) -> None:
        self.saved.append(sub)


class FakeMailer:
    def __init__(self) -> None:
        self.sent: list[tuple[str, str]] = []

    def send(self, to: str, template: str) -> None:
        self.sent.append((to, template))


def test_resilie_et_previent():
    subs, mailer = InMemorySubscriptions(), FakeMailer()
    CancelSubscription(subs, mailer).run("sub_1")
    assert subs.saved[0].status == "cancelled"
    assert mailer.sent == [("ada@example.com", "subscription-cancelled")]
