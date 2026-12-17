from patterns.distributed.consistency_models import Primary, Replica, Session


def test_une_lecture_sur_le_replica_est_perimee_puis_converge():
    primary = Primary()
    replica = Replica(primary)
    primary.write("order-42", "en attente")
    replica.catch_up()

    primary.write("order-42", "payée")
    assert replica.get("order-42") == "en attente"

    replica.catch_up()
    assert replica.get("order-42") == "payée"


def test_la_session_relit_sa_propre_ecriture():
    primary = Primary()
    replica = Replica(primary)
    buyer = Session(primary)
    buyer.write("order-42", "payée")

    assert replica.get("order-42") is None
    assert buyer.read("order-42", replica) == "payée"


def test_la_garantie_vaut_pour_la_session_pas_pour_les_autres():
    primary = Primary()
    replica = Replica(primary)
    buyer, support = Session(primary), Session(primary)
    buyer.write("order-42", "payée")

    assert support.read("order-42", replica) is None


def test_une_session_ne_recule_pas_en_changeant_de_replica():
    primary = Primary()
    fresh, late = Replica(primary), Replica(primary)
    primary.write("order-42", "payée")
    fresh.catch_up()

    support = Session(primary)
    assert support.read("order-42", fresh) == "payée"
    assert late.get("order-42") is None
    assert support.read("order-42", late) == "payée"
