import pytest

from patterns.gof_behavioral.state import Action, Order, Status, TransitionRefused, next_status


def test_le_meme_appel_fait_des_choses_differentes_selon_l_etat():
    paid = Order()
    paid.pay()
    paid.cancel()
    assert paid.status == "remboursée"

    pending = Order()
    pending.cancel()
    assert pending.status == "annulée"


def test_les_transitions_interdites_sont_refusees():
    order = Order()
    with pytest.raises(TransitionRefused, match="scan impossible : commande en attente"):
        order.scan()
    order.pay()
    order.scan()
    with pytest.raises(TransitionRefused, match="annulation impossible : commande utilisée"):
        order.cancel()
    assert order.status == "utilisée"  # un refus ne change pas l'état


def test_variante_par_table():
    assert next_status(next_status(Status.PENDING, Action.PAY), Action.SCAN) == Status.USED
    with pytest.raises(TransitionRefused, match="cancel depuis used"):
        next_status(Status.USED, Action.CANCEL)
