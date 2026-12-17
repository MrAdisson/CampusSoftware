"""Tests du code de la fiche Anti-Corruption Layer."""

import asyncio
from datetime import date

import pytest
from anti_corruption_layer.pms_reservations import PmsReservations, Reservation, translate

RAW = {
    "RES_NO": "004211",
    "STAT": "CNF",
    "ARR": "20260714",
    "DEP": "20260717",
    "GUEST": "DURAND/MARIE MME",
    "AMT": "389.50",
}


def test_traduction():
    assert translate(RAW) == Reservation(
        "004211", "confirmed", date(2026, 7, 14), date(2026, 7, 17), "DURAND", "MARIE", 38950
    )
    assert translate({**RAW, "AMT": "0.1"}).total_cents == 10


def test_statut_inconnu_refuse():
    with pytest.raises(ValueError, match="statut PMS inconnu"):
        translate({**RAW, "STAT": "WL"})


def test_adaptateur():
    async def get(path: str) -> dict[str, str]:
        assert path == "/api/res?no=004211"
        return RAW

    assert asyncio.run(PmsReservations(get).by_reference("004211")).status == "confirmed"
