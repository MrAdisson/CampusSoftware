# Généré depuis la fiche app/styles/functional-core-imperative-shell (bloc « reminders/core.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class Invoice:
    id: str
    customer_email: str
    due: date
    reminders_sent: int


@dataclass(frozen=True)
class SendReminder:
    invoice_id: str
    to: str
    level: int


def reminders_to_send(invoices: list[Invoice], today: date) -> list[SendReminder]:
    """Des valeurs en entrée, des décisions en sortie. Aucune entrée-sortie."""
    actions = []
    for invoice in invoices:
        if invoice.reminders_sent >= 3:
            continue
        if (today - invoice.due).days >= 7 * (invoice.reminders_sent + 1):
            level = invoice.reminders_sent + 1
            actions.append(SendReminder(invoice.id, invoice.customer_email, level))
    return actions
