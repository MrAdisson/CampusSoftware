from patterns.principles.law_of_demeter import (
    Contact,
    Customer,
    OpenCustomer,
    OpenOrder,
    Order,
    Ticket,
    reminder,
    reminder_before,
    seat_list,
)


def test_sans_contact_designe_le_rappel_va_a_l_acheteur():
    order = Order("rock-25", Customer("ana@example.com"))
    assert reminder(order) == "ana@example.com : rappel pour rock-25"


def test_avant_l_appelant_navigue_et_ignore_le_contact_designe():
    lea = OpenCustomer(Contact("lea@example.com"))
    order = OpenOrder("rock-25", OpenCustomer(Contact("ce@example.com"), delegate=lea))
    assert reminder_before(order) == "ce@example.com : rappel pour rock-25"


def test_apres_la_regle_est_dans_customer():
    customer = Customer("ce@example.com", delegate=Customer("lea@example.com"))
    assert reminder(Order("rock-25", customer)) == "lea@example.com : rappel pour rock-25"


def test_lire_des_donnees_n_est_pas_une_violation():
    tickets = [Ticket("B12", False), Ticket("B13", True), Ticket("B14", False)]
    assert seat_list(tickets) == "B12, B14"
