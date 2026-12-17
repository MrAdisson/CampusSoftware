"""Tests du code de la fiche DTO."""

from dataclasses import asdict
from datetime import date

from dto.booking_response import BookingResponse
from entity.booking import Booking
from value_object.stay_period import StayPeriod


def test_reponse_depuis_reservation():
    b = Booking(StayPeriod(date(2026, 7, 14), date(2026, 7, 17)))
    assert asdict(BookingResponse.from_booking(b)) == {
        "id": str(b.id),
        "check_in": "2026-07-14",
        "check_out": "2026-07-17",
        "nights": 3,
        "status": "confirmed",
    }
