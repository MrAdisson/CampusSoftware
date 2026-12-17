from datetime import date

import pytest

from patterns.principles.tell_dont_ask import (
    GiftCard,
    OpenCard,
    balance_label,
    pay_at_desk,
    pay_online,
)

JUNE_30, JULY_1, YEAR_END = date(2026, 6, 30), date(2026, 7, 1), date(2026, 12, 31)


def test_avant_la_regle_recopiee_diverge_le_guichet_accepte_une_carte_expiree():
    expired = OpenCard(5000, JUNE_30)
    assert pay_online(expired, 4500, JULY_1) == 0
    assert pay_at_desk(expired, 4500) == 4500


def test_apres_la_carte_expiree_ne_couvre_rien():
    card = GiftCard(5000, JUNE_30)
    assert card.redeem(4500, JULY_1) == 0
    assert card.balance_cents == 5000


def test_la_carte_est_valable_jusqu_au_jour_d_expiration_inclus():
    assert GiftCard(5000, JUNE_30).redeem(4500, JUNE_30) == 4500


def test_couvre_au_plus_le_solde():
    card = GiftCard(5000, YEAR_END)
    assert card.redeem(4500, JULY_1) == 4500
    assert card.redeem(4500, JULY_1) == 500
    assert card.balance_cents == 0


def test_afficher_le_solde_ne_change_rien():
    card = GiftCard(5000, YEAR_END)
    assert balance_label(card) == "Solde : 50.00 €"
    assert card.balance_cents == 5000


def test_le_solde_est_en_lecture_seule():
    with pytest.raises(AttributeError):
        GiftCard(5000, YEAR_END).balance_cents = 0
