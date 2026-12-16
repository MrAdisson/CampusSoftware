import { describe, expect, it } from 'vitest';
import { EmailChannel, EventReminder, OrderConfirmation, SmsChannel } from './notifications';

describe('Bridge : notifications × canaux', () => {
	it('toute notification passe par tout canal', () => {
		expect(new EventReminder(new SmsChannel(), 'Jazz au parc', 2).send('+33600')).toBe(
			'sms → +33600 : Jazz au parc commence dans 2 h.',
		);
		expect(new OrderConfirmation(new EmailChannel(), 'o-42', 2).send('ana@example.com')).toContain(
			'Présentez le QR code',
		);
	});

	it('l’abstraction s’appuie sur les primitives du canal', () => {
		const sms = new OrderConfirmation(new SmsChannel(), 'o-42', 2).send('+33600');
		const text = sms.replace('sms → +33600 : ', '');
		expect(text).toHaveLength(40);
		expect(text.endsWith('…')).toBe(true);
	});
});
