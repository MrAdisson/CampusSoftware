from patterns.gof_behavioral.observer import EventStock, SoldOutBadge, Waitlist


def test_chaque_abonne_reagit_sans_que_le_stock_le_connaisse():
    stock = EventStock("rock-25", 2)
    badge, waitlist = SoldOutBadge(), Waitlist(["ana@example.com"])
    stock.subscribe(badge)
    stock.subscribe(waitlist)

    stock.sell(2)
    assert badge.visible
    assert waitlist.sent == []

    stock.release(1)
    assert not badge.visible
    assert waitlist.sent == ["ana@example.com : des places pour rock-25"]


def test_apres_desabonnement_plus_de_notification():
    stock = EventStock("jazz-26", 5)
    seen: list[int] = []
    unsubscribe = stock.subscribe(lambda change: seen.append(change.available))
    stock.sell(1)
    unsubscribe()
    stock.sell(1)
    assert seen == [4]
