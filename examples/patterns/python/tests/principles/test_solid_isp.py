from patterns.principles.solid_isp import BoxOffice, exchange, open_gate, open_gate_before


class FakeOffice:
    """Avant : pour tester le portique, il faut simuler aussi la vente."""

    def scan(self, code: str) -> bool:
        return True

    def sell(self, event: str) -> str:
        raise NotImplementedError

    def refund(self, code: str) -> None:
        raise NotImplementedError


class FakeScanner:
    """Après : une méthode suffit."""

    def scan(self, code: str) -> bool:
        return True


def test_le_portique_se_teste_avec_un_faux_objet():
    assert open_gate_before(FakeOffice(), "rock-1") == "ouvert"
    assert open_gate(FakeScanner(), "rock-1") == "ouvert"


def test_la_meme_billetterie_sert_le_portique_et_le_guichet():
    office = BoxOffice()
    rock = office.sell("rock")
    jazz = exchange(office, rock, "jazz")
    assert jazz == "jazz-2"
    assert open_gate(office, rock) == "fermé"  # échangé
    assert open_gate(office, jazz) == "ouvert"
    assert open_gate(office, jazz) == "fermé"  # déjà utilisé
