from patterns.principles.solid_srp import EventReport, Ticket, headcount, payout

TICKETS = [
    Ticket(4500, "valid"),
    Ticket(4500, "valid"),
    Ticket(4500, "late-cancelled"),
    Ticket(4500, "cancelled"),
]


def test_avant_la_regle_de_la_comptabilite_fausse_le_chiffre_de_l_accueil():
    report = EventReport(TICKETS)
    assert report.payout() == 13500  # juste : l'annulation tardive reste due
    assert report.headcount() == 3  # faux : seules 2 personnes viendront


def test_apres_chaque_service_a_sa_regle():
    assert payout(TICKETS) == 13500
    assert headcount(TICKETS) == 2
