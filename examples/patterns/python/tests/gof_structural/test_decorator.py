import pytest

from patterns.gof_structural.decorator import (
    FlakyGateway,
    Logging,
    Retrying,
    TransientError,
    build_gateway,
)


def test_reessaie_de_facon_transparente():
    log: list[str] = []
    gateway = build_gateway(FlakyGateway(2), log)
    assert gateway.charge("o-42", 9000) == "TX-o-42"
    assert log == ["→ o-42 9000", "← TX-o-42"]


def test_l_ordre_d_empilement_change_le_comportement():
    log: list[str] = []
    gateway = Retrying(Logging(FlakyGateway(2), log), 3)
    gateway.charge("o-42", 9000)
    assert len(log) == 6
    assert log[-1] == "← TX-o-42"


def test_abandonne_apres_les_tentatives_prevues():
    with pytest.raises(TransientError):
        Retrying(FlakyGateway(5), 3).charge("o-1", 100)


def test_les_autres_methodes_traversent_les_decorateurs():
    gateway = Logging(Retrying(FlakyGateway(0)), [])
    assert gateway.refund("TX-1") == "remboursé TX-1"
