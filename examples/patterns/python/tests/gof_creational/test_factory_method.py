import pytest

from patterns.gof_creational.factory_method import (
    JsonLinesExporter,
    JsonLinesWriter,
    UserRepository,
    create_database,
    export_rows,
)

URLS = ["postgres://db.local/app", "mongodb://db.local/app", "memory://"]


@pytest.mark.parametrize("url", URLS)
def test_l_url_choisit_l_implementation_et_le_code_ne_change_pas(url):
    db = create_database(url)
    assert url.startswith(db.kind)
    users = UserRepository(db)
    users.add("u1", "ada@example.com")
    assert users.exists("u1")


def test_une_base_inconnue_est_refusee():
    with pytest.raises(ValueError, match="Base inconnue : oracle"):
        create_database("oracle://db")


def test_factory_method_et_fabrique_en_parametre_donnent_le_meme_export():
    rows = [{"id": "u1", "email": "ada@example.com"}, {"id": "u2", "email": "alan@example.com"}]
    assert JsonLinesExporter().export(rows) == export_rows(rows, JsonLinesWriter)
    assert len(export_rows(rows, JsonLinesWriter).splitlines()) == 2
