import pytest

from patterns.gof_behavioral.chain_of_responsibility import (
    Decision,
    RefundRequest,
    audit,
    decide,
    first_of,
    pipeline,
    refund_desk,
    reject_duplicates,
    up_to,
)

both_forms = pytest.mark.parametrize("handle", [refund_desk.handle, decide])


def request(amount_cents: int, days_before_event: int = 30) -> RefundRequest:
    return RefundRequest("o-1", amount_cents, days_before_event)


@both_forms
def test_un_seul_maillon_traite_la_demande(handle):
    assert handle(request(3_000)) == Decision("automatique", True)
    assert handle(request(15_000)) == Decision("support", True)


@both_forms
def test_un_maillon_peut_traiter_en_refusant_et_l_ordre_lui_donne_la_priorite(handle):
    assert handle(request(3_000, -1)) == Decision("règlement", False)


@both_forms
def test_une_demande_que_personne_ne_traite_ressort_sans_decision(handle):
    assert handle(request(150_000)) is None


def test_les_maillons_apres_celui_qui_decide_ne_sont_pas_appeles():
    calls = []
    first_of(up_to(5_000, "automatique"), calls.append)(request(3_000))
    assert calls == []


def test_un_maillon_large_place_trop_tot_masque_les_suivants():
    wrong_order = first_of(up_to(20_000, "support"), up_to(5_000, "automatique"))
    assert wrong_order(request(3_000)) == Decision("support", True)


def test_un_dernier_maillon_qui_accepte_tout_garantit_une_reponse():
    complete = first_of(decide, lambda _: Decision("responsable", False))
    assert complete(request(150_000)) == Decision("responsable", False)


def test_un_middleware_coupe_la_chaine_en_n_appelant_pas_call_next():
    calls = []

    def last(r: RefundRequest) -> Decision | None:
        calls.append(r)
        return decide(r)

    handle = pipeline([reject_duplicates()], last)
    handle(request(3_000))
    assert handle(request(3_000)) == Decision("doublon", False)
    assert len(calls) == 1


def test_l_ordre_compte_l_audit_place_apres_le_controle_ne_voit_pas_les_doublons():
    outside, inside = [], []
    first = pipeline([audit(outside), reject_duplicates()], decide)
    second = pipeline([reject_duplicates(), audit(inside)], decide)
    for handle in (first, second):
        handle(request(3_000))
        handle(request(3_000))
    assert outside == ["→ o-1", "← automatique", "→ o-1", "← doublon"]
    assert inside == ["→ o-1", "← automatique"]
