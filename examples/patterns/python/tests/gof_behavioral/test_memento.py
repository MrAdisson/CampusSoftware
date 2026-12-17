from dataclasses import FrozenInstanceError

import pytest

from patterns.gof_behavioral.memento import Editor, RestorePoints, shallow_photo


def editor_with(*lines: str) -> Editor:
    editor = Editor()
    for line in lines:
        editor.append(line)
    return editor


def test_revient_a_l_etat_exact_de_la_photo():
    editor = editor_with("the colour", "the color")
    points = RestorePoints(editor)
    points.save("avant « Remplacer tout »")
    editor.replace_all("colour", "color")
    editor.bookmark(0)
    assert editor.lines == ("the color", "the color")

    assert points.undo() == "avant « Remplacer tout »"
    assert editor.lines == ("the colour", "the color")
    assert editor.bookmarks == frozenset()
    assert points.undo() is None


def test_remplacer_tout_ne_s_inverse_pas():
    editor = editor_with("the colour", "the color")
    editor.replace_all("colour", "color")
    editor.replace_all("color", "colour")
    assert editor.lines == ("the colour", "the colour")


def test_la_photo_est_figee_mais_son_etat_n_est_cache_que_par_convention():
    snapshot = editor_with("a").save("v1")
    assert repr(snapshot) == "Snapshot(label='v1')"
    with pytest.raises(FrozenInstanceError):
        snapshot.label = "v2"  # type: ignore[misc]
    assert snapshot._state.lines == ("a",)  # rien n'empêche de lire


def test_la_photo_partage_ce_qui_n_a_pas_change():
    editor = editor_with("a", "b")
    editor.bookmark(1)
    lines, bookmarks = editor.lines, editor.bookmarks
    editor.save("v1")
    assert editor.lines is lines  # prendre la photo ne copie rien
    editor.replace_all("a", "A")
    assert editor.lines is not lines  # seules les lignes sont copiées
    assert editor.bookmarks is bookmarks


def test_l_historique_est_borne():
    points = RestorePoints(Editor(), limit=2)
    for label in ("a", "b", "c"):
        points.save(label)
    assert points.labels == ["b", "c"]


def test_piege_de_la_copie_superficielle():
    photo = shallow_photo()
    assert photo.title == "Notes"
    assert len(photo.lines) == 2  # la photo a changé avec l'original
