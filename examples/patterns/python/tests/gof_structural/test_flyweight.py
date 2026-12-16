import dataclasses

import pytest

from patterns.gof_structural.flyweight import CategoryFactory, build_stadium


def test_dix_mille_places_trois_categories():
    factory = CategoryFactory()
    seats = build_stadium(factory, 100, 100)
    assert len(seats) == 10_000
    assert len(factory) == 3
    assert seats[50].category is seats[999].category


def test_l_etat_extrinseque_est_fourni_a_l_appel():
    seat = build_stadium(CategoryFactory(), 100, 100)[4500]
    assert seat.category.label(seat.row, seat.number) == "Cat. 2 · rang R46, place 1 · 35 €"


def test_le_poids_mouche_est_immuable():
    category = CategoryFactory().get("Cat. 1", 6500, "red")
    with pytest.raises(dataclasses.FrozenInstanceError):
        category.price_cents = 0  # type: ignore[misc]
