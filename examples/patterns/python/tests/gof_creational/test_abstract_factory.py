from patterns.gof_creational.abstract_factory import CARD, TRANSFER, Checkout, PaymentProvider

payload = '{"order":"o-42","status":"paid"}'


def test_le_client_fonctionne_avec_toute_famille():
    assert Checkout(CARD).start("o-42", 9000) == "https://pay.card.example/o-42?amount=9000"
    assert Checkout(TRANSFER).start("o-42", 9000) == "https://bank.example/transfer?ref=o-42&eur=90"


def test_les_produits_d_une_famille_vont_ensemble():
    signed_by_card = f"card-v1:{len(payload)}"
    assert Checkout(CARD).on_webhook(payload, signed_by_card)
    assert not Checkout(TRANSFER).on_webhook(payload, signed_by_card)


def test_famille_de_test():
    fake = PaymentProvider(
        create_session=lambda order, _amount: f"/fake-payment/{order}",
        verify_webhook=lambda _p, _s: True,
    )
    assert Checkout(fake).start("o-1", 100) == "/fake-payment/o-1"
