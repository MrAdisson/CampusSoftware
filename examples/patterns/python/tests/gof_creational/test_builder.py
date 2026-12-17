import dataclasses

import pytest

from patterns.gof_creational.builder import HttpRequest, req, retry


def test_arguments_nommes_et_valeurs_par_defaut():
    assert req.method == "POST" and req.timeout_ms == 5_000
    assert HttpRequest(url="https://example.com").method == "GET"
    assert retry.timeout_ms == 10_000 and req.timeout_ms == 5_000


def test_la_creation_refuse_une_requete_invalide():
    with pytest.raises(ValueError, match="URL invalide"):
        HttpRequest(url="example.com")
    with pytest.raises(ValueError, match="délai invalide"):
        HttpRequest(url="https://example.com", timeout_ms=0)


def test_l_objet_est_immuable():
    with pytest.raises(dataclasses.FrozenInstanceError):
        req.url = "https://autre.example"  # type: ignore[misc]
    with pytest.raises(TypeError):
        req.headers["x"] = "y"  # type: ignore[index]
