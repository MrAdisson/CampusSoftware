from patterns.principles.solid_ocp import (
    Booking,
    TicketStatus,
    gate_message,
    max_tickets,
    members_only,
    min_age,
    refusals,
    refusals_before,
)

TEENAGER = Booking(quantity=8, buyer_age=16, member=False)


def test_avant_et_apres_donnent_les_memes_refus():
    expected = ["6 billets au maximum", "Réservé aux 18 ans et plus"]
    assert refusals_before(TEENAGER, adults_only=True) == expected
    assert refusals([max_tickets(6), min_age(18)], TEENAGER) == expected


def test_une_regle_s_ajoute_sans_modifier_refusals():
    assert refusals([max_tickets(10), members_only], TEENAGER) == ["Prévente réservée aux abonnés"]
    assert refusals([], TEENAGER) == []


def test_un_ensemble_ferme_se_traite_avec_un_match():
    assert gate_message(TicketStatus.VALID) == "Entrée autorisée"
    assert gate_message(TicketStatus.SCANNED) == "Billet déjà utilisé"
    assert gate_message(TicketStatus.CANCELLED) == "Billet annulé"
