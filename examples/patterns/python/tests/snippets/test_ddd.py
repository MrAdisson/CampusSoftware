"""Tests du code des fiches DDD (généré depuis les fiches par `pnpm snippets`)."""

from dataclasses import FrozenInstanceError, replace
from datetime import date, datetime

import pytest
from aggregate.purchase_order import PurchaseOrder
from domain_event.booking import Booking as EventBooking
from domain_event.booking import BookingCancelled
from domain_service.quote_stay import LoyaltyTier, Quote, quote_stay
from entity.booking import Booking
from value_object.stay_period import StayPeriod


def stay(start: int, end: int) -> StayPeriod:
    return StayPeriod(date(2026, 7, start), date(2026, 7, end))


def test_value_object_egalite_immuabilite_validation():
    a = stay(14, 17)
    assert a == stay(14, 17) and a.nights == 3
    assert a.extended_by(2).nights == 5 and a.nights == 3
    assert a.overlaps(stay(16, 20)) and not a.overlaps(stay(17, 20))
    with pytest.raises(FrozenInstanceError):
        a.check_in = date(2026, 1, 1)  # type: ignore[misc]
    with pytest.raises(ValueError):
        replace(a, check_out=date(2026, 7, 1))  # replace revalide


def test_entity_egalite_par_identifiant():
    b, c = Booking(stay(14, 17)), Booking(stay(14, 17))
    assert b != c and len({b, c}) == 2
    b.reschedule(b.period.extended_by(2))
    assert b.period.nights == 5
    b.cancel()
    with pytest.raises(ValueError):
        b.reschedule(stay(20, 21))


def test_aggregate_aucun_chemin_ne_depasse_le_plafond():
    po = PurchaseOrder("PO-1", 100_000)
    po.add_line("chaise", 4, 15_000)
    with pytest.raises(ValueError):
        po.add_line("bureau", 1, 45_000)
    with pytest.raises(ValueError):
        po.change_quantity("chaise", 7)
    assert po.total_cents == 60_000
    po.change_quantity("chaise", 6)
    assert po.total_cents == 90_000


def test_domain_event_un_seul_evenement():
    b = EventBooking("bk1", "101")
    b.cancel(datetime(2026, 7, 1))
    b.cancel(datetime(2026, 7, 2))
    assert b.pull_events() == [BookingCancelled("bk1", "101", datetime(2026, 7, 1))]
    assert b.pull_events() == []


def test_domain_service_devis():
    class Plan:
        def total_for(self, s: StayPeriod) -> int:
            return s.nights * 12_000

    q = quote_stay(stay(14, 17), Plan(), LoyaltyTier.GOLD, 250, 2)
    assert q == Quote(36_000, 3_600, 1_500) and q.total_cents == 33_900
