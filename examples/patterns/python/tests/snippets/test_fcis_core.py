# Généré depuis la fiche app/styles/functional-core-imperative-shell (bloc « test_core.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from datetime import date

from reminders.core import Invoice, SendReminder, reminders_to_send


def test_deuxieme_relance_a_14_jours():
    invoice = Invoice("F1", "ada@example.com", due=date(2027, 1, 1), reminders_sent=1)

    assert reminders_to_send([invoice], today=date(2027, 1, 15)) == [
        SendReminder("F1", "ada@example.com", level=2)
    ]


def test_plus_rien_apres_trois_relances():
    invoice = Invoice("F1", "ada@example.com", due=date(2026, 1, 1), reminders_sent=3)

    assert reminders_to_send([invoice], today=date(2027, 1, 1)) == []
