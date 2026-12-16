from patterns.gof_behavioral.strategy import (
    Checkout,
    SeasonPass,
    checkout_total,
    early_bird,
    group,
    standard,
)


def test_strategies_interchangeables():
    assert Checkout(standard).total(5000, 3) == 15000
    assert Checkout(early_bird).total(5000, 3) == 12000
    assert Checkout(group(10, 0.1)).total(5000, 12) == 54000


def test_nouveau_tarif_sans_modifier_checkout():
    # Nouveau besoin : tarif étudiant. Une lambda suffit, Checkout ne change pas.
    def student(p: int, q: int) -> int:
        return max(0, p - 500) * q

    assert Checkout(student).total(5000, 2) == 9000


def test_changer_de_strategie_a_l_execution():
    checkout = Checkout(early_bird)
    assert checkout.total(5000, 1) == 4000
    checkout.pricing = standard  # fin de la prévente
    assert checkout.total(5000, 1) == 5000


def test_forme_classique_avec_etat():
    assert checkout_total(SeasonPass(included=2), 5000, 3) == 5000
