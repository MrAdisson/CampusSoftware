import pytest

from patterns.principles.information_hiding import (
    CompactSeatRow,
    LeakyRow,
    SeatRow,
    is_free_from_outside,
)

# Les mêmes tests pour les deux décisions : l'appelant ne peut pas les distinguer.
both_decisions = pytest.mark.parametrize("create", [SeatRow, CompactSeatRow])


def test_avant_un_champ_prive_n_empeche_pas_de_contourner_la_classe():
    row = LeakyRow(5)
    row.sold[2] = True  # aucune règle appliquée
    assert not is_free_from_outside(row, 3)


@both_decisions
def test_vend_une_place_une_seule_fois(create):
    row = create(5)
    assert row.sell(3)
    assert not row.sell(3)
    assert not row.is_free(3)
    assert row.free_count() == 4


@both_decisions
def test_refuse_une_place_qui_n_existe_pas(create):
    row = create(5)
    assert not row.sell(0)
    assert not row.sell(6)
    assert row.free_count() == 5
