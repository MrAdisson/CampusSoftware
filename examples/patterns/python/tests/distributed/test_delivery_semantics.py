import pytest

from patterns.distributed.delivery_semantics import Broker, Tickets, at_least_once, at_most_once


class Crash(Exception):
    pass


def crash() -> None:
    raise Crash


@pytest.fixture
def broker() -> Broker:
    broker = Broker()
    broker.send("order-42")
    return broker


@pytest.mark.parametrize("consume", [at_most_once, at_least_once])
def test_sans_panne_les_deux_ordres_donnent_le_meme_resultat(broker, consume):
    tickets = Tickets()
    consume(broker, tickets.issue)
    consume(broker, tickets.issue)
    assert tickets.issued == ["billet order-42"]


def test_au_plus_une_fois_la_panne_perd_le_message(broker):
    tickets = Tickets()
    with pytest.raises(Crash):
        at_most_once(broker, tickets.issue, crash)
    at_most_once(broker, tickets.issue)  # redémarrage
    assert tickets.issued == []


def test_au_moins_une_fois_la_panne_double_l_effet(broker):
    tickets = Tickets()
    with pytest.raises(Crash):
        at_least_once(broker, tickets.issue, crash)
    at_least_once(broker, tickets.issue)  # redémarrage
    assert tickets.issued == ["billet order-42", "billet order-42"]


def test_au_moins_une_fois_avec_un_effet_idempotent_un_seul_billet(broker):
    tickets = Tickets()
    with pytest.raises(Crash):
        at_least_once(broker, tickets.issue_once, crash)
    at_least_once(broker, tickets.issue_once)  # redémarrage
    assert tickets.issued == ["billet order-42"]


def test_seul_l_identifiant_metier_reconnait_un_renvoi_du_producteur(broker):
    tickets = Tickets()
    first = broker.receive()
    broker.send("order-42")  # le producteur n'a pas reçu la confirmation
    at_least_once(broker, tickets.issue_once)
    assert broker.receive().id != first.id
    at_least_once(broker, tickets.issue_once)
    assert tickets.issued == ["billet order-42"]
