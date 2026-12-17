"""Tests du code de la fiche Cache-Aside."""

from cache_aside.room_catalog import RoomCatalog


def make_catalog():
    db = {"DBL": {"name": "Double", "m2": 18}}
    reads: list[str] = []
    now = [0.0]

    def load(code: str) -> dict:
        reads.append(code)
        return dict(db[code])

    def save(code: str, value: dict) -> None:
        db[code] = dict(value)

    return RoomCatalog(load, save, ttl_s=600, clock=lambda: now[0]), reads, now


def test_succes_de_cache_puis_expiration():
    catalog, reads, now = make_catalog()
    assert catalog.room_type("DBL")["m2"] == 18
    assert catalog.room_type("DBL")["m2"] == 18
    assert reads == ["DBL"]  # la seconde lecture vient du cache
    now[0] = 601
    catalog.room_type("DBL")
    assert reads == ["DBL", "DBL"]  # expirée : relue en base


def test_la_mise_a_jour_invalide_l_entree():
    catalog, reads, _ = make_catalog()
    catalog.room_type("DBL")
    catalog.update_room_type("DBL", {"name": "Double", "m2": 20})
    assert catalog.room_type("DBL")["m2"] == 20
    assert reads == ["DBL", "DBL"]
