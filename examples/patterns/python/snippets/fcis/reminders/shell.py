# Généré depuis la fiche app/styles/functional-core-imperative-shell (bloc « reminders/shell.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from datetime import date

from reminders.core import reminders_to_send


def run(db, mailer) -> None:
    invoices = db.unpaid_invoices()  # 1. lire
    actions = reminders_to_send(invoices, date.today())  # 2. décider
    for action in actions:  # 3. agir
        mailer.send(action.to, template=f"relance-{action.level}")
        db.mark_reminded(action.invoice_id, action.level)
