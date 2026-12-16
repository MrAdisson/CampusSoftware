// #region detail
import type { Booking, ReminderSender } from './reminders'; // le détail connaît la règle
import type { SmtpClient } from './smtp-client';

export class SmtpReminders implements ReminderSender {
	constructor(private readonly smtp: SmtpClient) {}

	remind(booking: Booking): void {
		this.smtp.send(booking.email, 'C’est demain !', `<p>À demain : ${booking.event}</p>`);
	}
}
// #endregion detail
