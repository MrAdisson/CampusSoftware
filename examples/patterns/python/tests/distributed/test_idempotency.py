from concurrent.futures import ThreadPoolExecutor
from threading import Event, Lock

import pytest

from patterns.distributed.idempotency import (
    InProgress,
    KeyStore,
    Mismatch,
    Paid,
    Payment,
    PaymentApi,
    PaymentRequest,
)

REQUEST = PaymentRequest("order-42", 9000)
PAID = Paid(Payment("pay-1", 9000))


class FakeGateway:
    """Il débite une fois par clé, et peut perdre sa réponse ou attendre."""

    def __init__(self) -> None:
        self.calls = 0
        self.debits: dict[str, Payment] = {}
        self.lose_next_response = False
        self.entered, self.gate = Event(), Event()
        self.gate.set()
        self._lock = Lock()

    def charge(self, key: str, request: PaymentRequest) -> Payment:
        with self._lock:
            self.calls += 1
        self.entered.set()
        assert self.gate.wait(timeout=10)  # garde-fou : ne sert que si le test est cassé
        with self._lock:
            payment = self.debits.setdefault(
                key, Payment(f"pay-{len(self.debits) + 1}", request.amount_cents)
            )
        if self.lose_next_response:
            self.lose_next_response = False
            raise TimeoutError("délai dépassé")
        return payment


@pytest.fixture
def gateway() -> FakeGateway:
    return FakeGateway()


@pytest.fixture
def api(gateway: FakeGateway) -> PaymentApi:
    return PaymentApi(KeyStore(), gateway)


def test_rejoue_la_reponse_sans_rappeler_le_prestataire(api, gateway):
    assert api.charge("key-1", REQUEST) == PAID
    assert api.charge("key-1", REQUEST) == PAID
    assert gateway.calls == 1


def test_deux_cles_differentes_font_deux_paiements(api, gateway):
    api.charge("key-1", REQUEST)
    api.charge("key-2", REQUEST)
    assert len(gateway.debits) == 2


def test_refuse_la_meme_cle_avec_un_autre_contenu(api, gateway):
    api.charge("key-1", REQUEST)
    assert api.charge("key-1", PaymentRequest("order-42", 100)) == Mismatch()
    assert gateway.calls == 1


def test_refuse_la_seconde_requete_tant_que_la_premiere_tourne(api, gateway):
    gateway.gate.clear()
    with ThreadPoolExecutor() as pool:
        first = pool.submit(api.charge, "key-1", REQUEST)
        try:
            assert gateway.entered.wait(timeout=10)
            assert api.charge("key-1", REQUEST) == InProgress()
        finally:
            gateway.gate.set()
        assert first.result() == PAID
    assert api.charge("key-1", REQUEST) == PAID
    assert gateway.calls == 1


def test_huit_requetes_simultanees_un_seul_debit(api, gateway):
    with ThreadPoolExecutor(8) as pool:
        outcomes = list(pool.map(lambda _: api.charge("key-1", REQUEST), range(8)))
    assert PAID in outcomes
    assert all(o in (PAID, InProgress()) for o in outcomes)
    assert gateway.calls == 1


def test_reprend_apres_une_reponse_perdue_sans_second_debit(api, gateway):
    gateway.lose_next_response = True
    with pytest.raises(TimeoutError):
        api.charge("key-1", REQUEST)

    assert api.charge("key-1", REQUEST) == PAID
    assert gateway.calls == 2
    assert len(gateway.debits) == 1
