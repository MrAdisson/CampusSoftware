from dataclasses import FrozenInstanceError

import pytest

from patterns.gof_behavioral.memento import RestorePoints, RoomDraft, shallow_photo


def draft_with_prices() -> RoomDraft:
    draft = RoomDraft()
    draft.set_price("orchestre", 4500)
    draft.set_price("balcon", 2990)
    return draft


def test_revient_a_l_etat_exact_de_la_photo():
    draft = draft_with_prices()
    points = RestorePoints(draft)
    points.save("avant la hausse")
    draft.raise_prices(10)
    draft.block_seat("A1")
    assert draft.prices == {"orchestre": 5000, "balcon": 3300}

    assert points.undo() == "avant la hausse"
    assert draft.prices == {"orchestre": 4500, "balcon": 2990}
    assert draft.blocked == frozenset()
    assert points.undo() is None


def test_la_hausse_arrondie_ne_s_inverse_pas():
    draft = RoomDraft()
    draft.set_price("orchestre", 4500)
    draft.set_price("loge", 4540)
    draft.raise_prices(10)
    assert draft.prices == {"orchestre": 5000, "loge": 5000}


def test_la_photo_est_figee_mais_son_etat_n_est_cache_que_par_convention():
    snapshot = draft_with_prices().save("v1")
    assert repr(snapshot) == "Snapshot(label='v1')"
    with pytest.raises(FrozenInstanceError):
        snapshot.label = "v2"
    with pytest.raises(TypeError):
        snapshot._state.prices["balcon"] = 1  # lecture seule (MappingProxyType)
    assert snapshot._state.prices["balcon"] == 2990  # mais rien n'empêche de lire


def test_la_photo_partage_ce_qui_n_a_pas_change():
    draft = draft_with_prices()
    draft.block_seat("A1")
    prices, blocked = draft.prices, draft.blocked
    draft.save("v1")
    assert draft.prices is prices  # prendre la photo ne copie rien
    draft.set_price("balcon", 3300)
    assert draft.prices is not prices  # seuls les prix sont copiés
    assert draft.blocked is blocked


def test_l_historique_est_borne():
    points = RestorePoints(RoomDraft(), limit=2)
    for label in ("a", "b", "c"):
        points.save(label)
    assert points.labels == ["b", "c"]


def test_piege_de_la_copie_superficielle():
    photo = shallow_photo()
    assert photo.name == "Grande salle"
    assert photo.prices["balcon"] == 3300  # la photo a changé avec l'original
