from patterns.gof_structural.adapter import (
    Declined,
    LegacyPayAdapter,
    LegacyPayClient,
    Paid,
    PaymentGateway,
)


def test_traduit_centimes_et_codes():
    gateway: PaymentGateway = LegacyPayAdapter(LegacyPayClient())
    assert gateway.charge("o-42", 9000) == Paid("TX-o-42")
    assert gateway.charge("o-43", 150000) == Declined("plafond dépassé")
