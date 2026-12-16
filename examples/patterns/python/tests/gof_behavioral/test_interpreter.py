from patterns.gof_behavioral.interpreter import (
    GOLD_GROUP,
    And,
    AtLeast,
    CategoryIs,
    Field,
    Order,
    Promo,
    best_percent,
)

GOLD_ORDER = Order(12, 96000, "or")
SILVER_ORDER = Order(12, 60000, "argent")
BIG_ORDER = Order(4, 120000, "argent")


def test_evalue_l_arbre_sur_une_commande():
    assert GOLD_GROUP.interpret(GOLD_ORDER)
    assert not GOLD_GROUP.interpret(SILVER_ORDER)
    assert not GOLD_GROUP.interpret(Order(4, 96000, "or"))


def test_une_regle_composee_s_utilise_comme_une_regle_simple():
    gold_or_big = GOLD_GROUP | AtLeast(Field.TOTAL_CENTS, 100000)
    assert gold_or_big.interpret(GOLD_ORDER)
    assert gold_or_big.interpret(BIG_ORDER)
    assert not gold_or_big.interpret(SILVER_ORDER)
    assert (~gold_or_big).interpret(SILVER_ORDER)


def test_choisit_la_meilleure_promotion_applicable():
    promos = [Promo(15, GOLD_GROUP), Promo(10, AtLeast(Field.QUANTITY, 10))]
    assert best_percent(promos, GOLD_ORDER) == 15
    assert best_percent(promos, SILVER_ORDER) == 10
    assert best_percent(promos, BIG_ORDER) == 0


def test_les_operateurs_construisent_un_arbre_et_non_un_booleen():
    assert GOLD_GROUP == And(AtLeast(Field.QUANTITY, 10), CategoryIs("or"))
    # `and` ne se surcharge pas : il renvoie ici la règle de droite, sans rien combiner.
    assert (AtLeast(Field.QUANTITY, 10) and CategoryIs("or")) == CategoryIs("or")
