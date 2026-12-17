import pytest

from patterns.principles.separation_of_concerns import (
    GroupRequest,
    audited,
    group_price_cents,
    parse_request,
    quote,
    quote_before,
)


@pytest.mark.parametrize("text", ["rock-25 2", "rock-25 12", "rock-25", "rock-25 0"])
def test_meme_resultat_et_meme_journal(text):
    before: list[str] = []
    after: list[str] = []
    assert audited(after)(quote)(text) == quote_before(text, before)
    assert after == before


def test_calcule_un_devis_complet():
    assert quote("rock-25 12") == "12 billets rock-25 : 486.00 €"
    assert quote("rock-25") == "demande illisible"


def test_la_regle_de_prix_se_teste_seule():
    assert group_price_cents(9) == 40_500
    assert group_price_cents(10) == 40_500  # la remise démarre à 10


def test_la_lecture_se_teste_seule():
    assert parse_request("rock-25 12") == GroupRequest("rock-25", 12)
    assert parse_request("rock-25 douze") is None
