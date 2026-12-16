"""Chain of Responsibility · Billetterie : qui décide d'un remboursement ?

Chaque maillon traite la demande, ou la transmet au suivant.
"""

from abc import ABC, abstractmethod
from collections.abc import Callable
from dataclasses import dataclass
from functools import partial
from typing import Protocol


@dataclass(frozen=True)
class RefundRequest:
    order_id: str
    amount_cents: int
    days_before_event: int  # négatif si l'événement est déjà passé


@dataclass(frozen=True)
class Decision:
    by: str
    approved: bool


# #region classic
class RefundHandler(ABC):
    def __init__(self, following: "RefundHandler | None" = None) -> None:
        self._following = following

    def handle(self, request: RefundRequest) -> Decision | None:
        """Le premier maillon qui décide arrête la chaîne. Personne : None."""
        decision = self._decide(request)
        if decision is None and self._following is not None:
            return self._following.handle(request)
        return decision

    @abstractmethod
    def _decide(self, request: RefundRequest) -> Decision | None: ...


class PastEvent(RefundHandler):
    def _decide(self, request: RefundRequest) -> Decision | None:
        # Traiter n'est pas accepter : ce maillon décide, et il refuse.
        return Decision("règlement", False) if request.days_before_event < 0 else None


class SmallAmount(RefundHandler):
    def _decide(self, request: RefundRequest) -> Decision | None:
        return Decision("automatique", True) if request.amount_cents <= 5_000 else None


class SupportAgent(RefundHandler):
    def _decide(self, request: RefundRequest) -> Decision | None:
        return Decision("support", True) if request.amount_cents <= 20_000 else None


refund_desk = PastEvent(SmallAmount(SupportAgent()))
# #endregion classic


# #region pythonic
Handler = Callable[[RefundRequest], Decision | None]


def past_event(request: RefundRequest) -> Decision | None:
    return Decision("règlement", False) if request.days_before_event < 0 else None


def up_to(limit_cents: int, by: str) -> Handler:
    return lambda r: Decision(by, True) if r.amount_cents <= limit_cents else None


def first_of(*handlers: Handler) -> Handler:
    """Les maillons ne se connaissent pas : c'est la liste qui fixe l'ordre."""

    def handle(request: RefundRequest) -> Decision | None:
        decisions = (handler(request) for handler in handlers)  # paresseux
        return next((d for d in decisions if d is not None), None)

    return handle


decide = first_of(past_event, up_to(5_000, "automatique"), up_to(20_000, "support"))
# #endregion pythonic


# #region middleware
class Middleware(Protocol):
    def __call__(self, request: RefundRequest, call_next: Handler) -> Decision | None: ...


def audit(log: list[str]) -> Middleware:
    """Agit avant ET après, et transmet toujours."""

    def middleware(request: RefundRequest, call_next: Handler) -> Decision | None:
        log.append(f"→ {request.order_id}")
        decision = call_next(request)
        log.append(f"← {decision.by if decision else 'personne'}")
        return decision

    return middleware


def reject_duplicates() -> Middleware:
    """Transmet, ou coupe la chaîne en n'appelant pas `call_next`."""
    seen: set[str] = set()

    def middleware(request: RefundRequest, call_next: Handler) -> Decision | None:
        if request.order_id in seen:
            return Decision("doublon", False)
        seen.add(request.order_id)
        return call_next(request)

    return middleware


def pipeline(middlewares: list[Middleware], last: Handler) -> Handler:
    """Le premier de la liste est le plus à l'extérieur ; `last` est au bout."""
    chain = last
    for middleware in reversed(middlewares):
        chain = partial(middleware, call_next=chain)
    return chain


# #endregion middleware
