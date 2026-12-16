import pytest

from patterns.gof_creational.factory_method import (
    Issuer,
    PdfTicket,
    Seat,
    Ticket,
    TicketIssuer,
    WalletIssuer,
    WalletPass,
)

ada = Seat("jazz-2027", "B", 12, "Ada")
alan = Seat("jazz-2027", "B", 13, "Alan")


def test_la_factory_est_un_parametre():
    assert [t.format for t in Issuer().issue([ada, alan])] == ["pdf", "pdf"]
    assert [t.format for t in Issuer(WalletPass).issue([ada])] == ["wallet"]


def test_logique_d_emission_partagee():
    with pytest.raises(ValueError, match="un seul événement"):
        Issuer(WalletPass).issue([ada, Seat("rock-2027", "A", 1, "Grace")])


def test_nouveau_format_sans_modifier_l_emetteur():
    class SmsTicket:
        format = "sms"

        def __init__(self, seat: Seat):
            self.seat = seat

        def render(self) -> str:
            return f"Billet {self.seat.row}{self.seat.number}"

    assert [t.render() for t in Issuer(SmsTicket).issue([ada])] == ["Billet B12"]


def test_forme_classique_gof():
    class PdfIssuer(TicketIssuer):
        def create_ticket(self, seat: Seat) -> Ticket:
            return PdfTicket(seat)

    assert [t.format for t in WalletIssuer().issue([ada])] == ["wallet"]
    assert PdfIssuer().issue([alan])[0].render() == "PDF · jazz-2027 · rang B, place 13 · Alan"
