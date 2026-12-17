from itertools import product

from patterns.principles.dry_kiss_yagni import (
    Invoice,
    can_change,
    can_exchange,
    can_refund,
    cart_fees,
    cart_total,
    invoice_fees,
    service_fees,
)

PRICES = [333, 333, 333]


def test_le_panier_et_la_facture_ne_trouvent_pas_les_memes_frais():
    assert cart_fees(PRICES) == 51
    assert invoice_fees(PRICES) == 50


def test_avec_une_seule_definition_ils_sont_toujours_d_accord():
    assert Invoice.of(PRICES) == Invoice(subtotal=999, fees=50)
    assert cart_total(PRICES) == Invoice.of(PRICES).total == 1049


def test_round_arrondit_au_pair_contrairement_a_la_regle_choisie():
    """5 % de 1050 = 52,5 : `round` donne 52, notre règle donne 53."""
    assert round(1050 / 20) == 52
    assert service_fees([1050]) == 53


def test_les_deux_fonctions_repondent_comme_l_ancienne():
    for days, cancelled, member in product(range(21), [True, False], [True, False]):
        assert can_refund(days, cancelled) == can_change("refund", days, cancelled, member)
        assert can_exchange(days, member) == can_change("exchange", days, cancelled, member)
