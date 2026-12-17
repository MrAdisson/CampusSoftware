import pytest

from patterns.principles.coupling_cohesion import admitted, admitted_before, read_tickets

V1 = "code;zone;status\nrock-25-1;B;1\nrock-25-2;B;2\n"
# La billetterie ajoute une colonne « gate » : le même contenu, un format qui a bougé.
V2 = "code;gate;zone;status\nrock-25-1;nord;B;1\nrock-25-2;nord;B;2\n"


def test_les_deux_versions_refusent_le_billet_deja_scanne():
    assert admitted_before(V1) == ["rock-25-1"]
    assert admitted(read_tickets(V1)) == ["rock-25-1"]


def test_avant_une_colonne_ajoutee_laisse_entrer_un_billet_deja_scanne():
    assert admitted_before(V2) == ["rock-25-1", "rock-25-2"]


def test_apres_la_colonne_ajoutee_ne_change_rien():
    assert admitted(read_tickets(V2)) == ["rock-25-1"]


def test_apres_le_couplage_qui_reste_casse_bruyamment():
    with pytest.raises(KeyError, match="status"):
        read_tickets("code;state\nrock-25-1;1")
    with pytest.raises(ValueError, match="'9' is not a valid Status"):
        read_tickets("code;status\nrock-25-1;9")
