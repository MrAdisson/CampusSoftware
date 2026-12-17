import { describe, expect, it } from 'vitest';
import { sendReminders as sendRemindersBefore } from './before';
import { type Booking, sendReminders } from './reminders';
import { SmtpClient } from './smtp-client';
import { SmtpReminders } from './smtp-reminders';

const bookings: Booking[] = [
	{ email: 'ana@example.com', event: 'Rock', daysLeft: 1 },
	{ email: 'bob@example.com', event: 'Jazz', daysLeft: 5 },
];
const mail = { to: 'ana@example.com', subject: 'C’est demain !', html: '<p>À demain : Rock</p>' };

describe('Inversion des dépendances', () => {
	it('avant et après envoient le même e-mail', () => {
		const before = new SmtpClient();
		sendRemindersBefore(bookings, before);
		expect(before.sent).toEqual([mail]);

		const after = new SmtpClient();
		sendReminders(bookings, new SmtpReminders(after));
		expect(after.sent).toEqual([mail]);
	});

	it('la règle se teste sans e-mail ni HTML', () => {
		const reminded: string[] = [];
		sendReminders(bookings, { remind: (b) => reminded.push(b.event) });
		expect(reminded).toEqual(['Rock']);
	});
});
