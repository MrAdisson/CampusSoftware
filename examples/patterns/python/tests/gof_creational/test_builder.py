from dataclasses import FrozenInstanceError
from datetime import datetime

import pytest

from patterns.gof_creational.builder import EventListing, InvalidEvent, PriceTier, replace

date = datetime(2027, 6, 21, 20, 0)
standard = PriceTier(name="standard", price=4500)


def test_arguments_nommes_et_objet_fige():
    jazz = EventListing(
        title="Jazz", venue="Grande Halle", starts_at=date, capacity=300, tiers=(standard,)
    )
    assert jazz.min_age == 0
    with pytest.raises(FrozenInstanceError):
        jazz.capacity = 10  # type: ignore[misc]


def test_validation_a_la_creation():
    with pytest.raises(InvalidEvent, match="au moins un tarif"):
        EventListing(title="Vide", venue="Salle", starts_at=date, capacity=10, tiers=())


def test_variante_par_copie_modifiee():
    jazz = EventListing(
        title="Jazz", venue="Halle", starts_at=date, capacity=300, tiers=(standard,)
    )
    late = replace(jazz, title="Jazz, séance de 22 h", min_age=18)
    assert (late.min_age, jazz.min_age) == (18, 0)
    with pytest.raises(InvalidEvent):
        replace(jazz, capacity=0)  # la validation s'applique aussi aux copies
