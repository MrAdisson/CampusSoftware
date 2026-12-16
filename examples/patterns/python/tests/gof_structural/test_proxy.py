import pytest

from patterns.gof_structural.proxy import (
    GuardedEventAdmin,
    LazySeatMap,
    LoadedSeatMap,
    RealEventAdmin,
    User,
)


def test_protection_transmet_ou_refuse():
    real = RealEventAdmin()
    assert GuardedEventAdmin(real, User("Léa", "organizer")).cancel("rock-25") == "rock-25 annulé"
    with pytest.raises(PermissionError):
        GuardedEventAdmin(real, User("Tom", "staff")).cancel("jazz-26")
    assert real.cancelled == ["rock-25"]


def test_virtuel_charge_au_premier_appel_seulement():
    LoadedSeatMap.loads = 0
    seat_map = LazySeatMap("zenith")
    assert LoadedSeatMap.loads == 0
    assert seat_map.free("balcon") == 80
    seat_map.free("fosse")
    assert LoadedSeatMap.loads == 1
