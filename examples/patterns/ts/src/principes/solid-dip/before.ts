import type { Booking } from './reminders';
// #region before
import type { SmtpClient } from './smtp-client';

/** Le client SMTP est injecté, mais la règle métier en dépend toujours. */
export function sendReminders(bookings: Booking[], smtp: SmtpClient): void {
	for (const booking of bookings.filter((b) => b.daysLeft === 1)) {
		smtp.send(booking.email, 'C’est demain !', `<p>À demain : ${booking.event}</p>`);
	}
}
// #endregion before
