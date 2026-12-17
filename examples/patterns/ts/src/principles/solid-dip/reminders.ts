/**
 * Inversion des dépendances · Billetterie : rappeler un événement la veille.
 * Ce fichier est la règle métier. Il n'importe rien.
 */

// #region policy
export interface Booking {
	email: string;
	event: string;
	daysLeft: number;
}

/** Déclaré ici, par celui qui en a besoin, et avec ses mots. */
export interface ReminderSender {
	remind(booking: Booking): void;
}

/** La règle : un rappel, la veille. */
export function sendReminders(bookings: Booking[], sender: ReminderSender): void {
	for (const booking of bookings.filter((b) => b.daysLeft === 1)) sender.remind(booking);
}
// #endregion policy
