from patterns.gof_structural.bridge import (
    EmailChannel,
    EventReminder,
    OrderConfirmation,
    SmsChannel,
)


def test_toute_notification_passe_par_tout_canal():
    reminder = EventReminder(SmsChannel(), "Jazz au parc", 2)
    assert reminder.send("+33600") == "sms → +33600 : Jazz au parc commence dans 2 h."
    email = OrderConfirmation(EmailChannel(), "o-42", 2).send("ana@example.com")
    assert "Présentez le QR code" in email


def test_l_abstraction_s_appuie_sur_les_primitives_du_canal():
    sms = OrderConfirmation(SmsChannel(), "o-42", 2).send("+33600")
    text = sms.removeprefix("sms → +33600 : ")
    assert len(text) == 40
    assert text.endswith("…")
