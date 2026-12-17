import pytest

from patterns.principles.composition_over_inheritance import (
    BulkRegister,
    CountedBulk,
    CountedSimple,
    CountingByInheritance,
    CountingRegister,
    SimpleRegister,
    early_bird,
    price_of,
    service_fee,
    student,
)

BATCH = ["A1", "A2", "A3"]


def test_par_heritage_trois_billets_en_lot_comptent_pour_six_scans():
    register = CountingByInheritance()
    register.add_all(BATCH)
    assert len(register) == 3
    assert register.scans == 6


@pytest.mark.parametrize("inner", [SimpleRegister(), BulkRegister()])
def test_par_composition_le_compte_est_juste_quel_que_soit_le_registre(inner):
    register = CountingRegister(inner)
    register.add_all(BATCH)
    register.add("A1")  # déjà scanné : un scan de plus, pas une entrée de plus
    assert register.scans == 4
    assert len(register) == 3


def test_le_meme_mixin_compte_juste_ou_ne_compte_rien():
    simple, bulk = CountedSimple(), CountedBulk()
    simple.add_all(BATCH)
    bulk.add_all(BATCH)
    assert (simple.scans, bulk.scans) == (3, 0)
    assert (len(simple), len(bulk)) == (3, 3)


def test_set_update_n_appelle_pas_un_add_redefini():
    """Le piège inverse de Java : en CPython, `set.update` ignore la sous-classe."""

    class CountingSet(set):
        scans = 0

        def add(self, code):
            self.scans += 1
            super().add(code)

    codes = CountingSet()
    codes.update(BATCH)
    assert (len(codes), codes.scans) == (3, 0)


def test_combine_les_regles_sans_classe_par_combinaison():
    assert price_of(4000, []) == 4000
    assert price_of(4000, [student, service_fee]) == 3350


def test_l_ordre_des_regles_compte():
    assert price_of(4000, [student, early_bird]) == 2700
    assert price_of(4000, [early_bird, student]) == 2800
