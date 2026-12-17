"""Tests du code de la fiche Specification."""

from datetime import datetime

from specification.booking_specs import Booking, confirmed, flexible_rate, free_cancellation

NOW = datetime(2026, 7, 1, 12)


def booking(status="confirmed", rate="flexible", check_in=datetime(2026, 7, 10, 15)) -> Booking:
    return Booking(status, rate, check_in)


def test_annulation_gratuite():
    spec = free_cancellation(NOW)
    assert spec(booking())
    assert not spec(booking(rate="non-refundable"))
    assert not spec(booking(status="cancelled"))
    assert not spec(booking(check_in=datetime(2026, 7, 3, 11, 59)))
    assert spec(booking(check_in=datetime(2026, 7, 3, 12)))


def test_operateurs():
    assert (~confirmed)(booking(status="cancelled"))
    assert (confirmed | flexible_rate)(booking(rate="non-refundable"))
    assert not (confirmed & flexible_rate)(booking(rate="non-refundable"))
