from patterns.gof_structural.facade import (
    Checkout,
    Done,
    Failed,
    Inventory,
    Mailer,
    Payments,
    Tickets,
)


def make(seats: int = 10, limit: int = 50_000):
    inventory, mailer = Inventory(seats, 4500), Mailer()
    return Checkout(inventory, Payments(limit), Tickets(), mailer), inventory, mailer


def test_une_seule_operation_pour_tout_le_parcours():
    checkout, inventory, mailer = make()
    assert checkout.buy("rock-25", 2, "ana@example.com") == Done(["rock-25-1", "rock-25-2"])
    assert inventory.seats_left == 8
    assert mailer.sent == ["ana@example.com : Vos billets : rock-25-1, rock-25-2"]


def test_refuse_quand_c_est_complet():
    checkout, _, _ = make(seats=1)
    assert checkout.buy("rock-25", 2, "ana@example.com") == Failed("complet")


def test_remet_les_places_en_stock_si_paiement_refuse():
    checkout, inventory, mailer = make(limit=5000)
    assert checkout.buy("rock-25", 3, "ana@example.com") == Failed("paiement refusé")
    assert inventory.seats_left == 10
    assert mailer.sent == []
