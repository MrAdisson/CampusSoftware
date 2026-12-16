from patterns.gof_behavioral.command import AddTickets, ApplyPromo, Cart, History, add_tickets


def test_execute_puis_annule_dans_l_ordre_inverse():
    cart, history = Cart(), History()
    history.run(AddTickets(cart, "rock-25", 2))
    history.run(ApplyPromo(cart, 10))
    assert history.labels == ["ajouter 2 × rock-25", "promo 10 %"]

    assert history.undo() == "promo 10 %"
    assert cart.discount_percent == 0
    assert history.undo() == "ajouter 2 × rock-25"
    assert cart.lines == {}
    assert history.undo() is None


def test_une_commande_garde_l_etat_necessaire_a_son_annulation():
    cart, history = Cart(), History()
    history.run(ApplyPromo(cart, 10))
    history.run(ApplyPromo(cart, 25))
    history.undo()
    assert cart.discount_percent == 10


def test_variante_fonctionnelle():
    cart = Cart()
    undo = add_tickets(cart, "jazz-26", 3)()
    assert cart.lines == {"jazz-26": 3}
    undo()
    assert cart.lines == {}
