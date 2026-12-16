from itertools import islice

from patterns.gof_behavioral.iterator import OrderIterator, OrdersApi, all_orders


def test_parcourt_toutes_les_pages_comme_une_seule_suite():
    expected = [f"o-{i}" for i in range(1, 8)]
    assert list(OrderIterator(OrdersApi(7, 3))) == expected
    assert list(all_orders(OrdersApi(7, 3))) == expected


def test_ne_charge_que_les_pages_necessaires():
    api = OrdersApi(1000, 50)
    assert list(islice(all_orders(api), 3)) == ["o-1", "o-2", "o-3"]
    assert api.calls == 1


def test_gere_une_liste_vide():
    assert list(all_orders(OrdersApi(0, 10))) == []
