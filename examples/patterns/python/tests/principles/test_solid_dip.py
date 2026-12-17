from patterns.principles.solid_dip import Booking, send_reminders
from patterns.principles.solid_dip_smtp import SmtpClient, SmtpReminders

BOOKINGS = [
    Booking("ana@example.com", "Rock", days_left=1),
    Booking("bob@example.com", "Jazz", days_left=5),
]


def test_le_detail_envoie_le_rappel_par_email():
    smtp = SmtpClient()
    send_reminders(BOOKINGS, SmtpReminders(smtp))
    assert smtp.sent == [("ana@example.com", "C’est demain !", "<p>À demain : Rock</p>")]


def test_la_regle_se_teste_sans_email_ni_html():
    class FakeSender:
        def __init__(self) -> None:
            self.events: list[str] = []

        def remind(self, booking: Booking) -> None:
            self.events.append(booking.event)

    sender = FakeSender()
    send_reminders(BOOKINGS, sender)
    assert sender.events == ["Rock"]
