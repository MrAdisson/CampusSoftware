import { describe, expect, it } from 'vitest';
import { Customer, Order, reminder, reminderBefore, seatList } from './reminder';

describe('Loi de Déméter : rappel d’un événement', () => {
	it('sans contact désigné, le rappel va à l’acheteur', () => {
		expect(reminder(new Order('rock-25', new Customer('ana@example.com')))).toBe(
			'ana@example.com : rappel pour rock-25',
		);
	});

	it('avant : l’appelant navigue, et ignore le contact désigné', () => {
		const customer = { contact: { email: 'ce@example.com' }, delegate: { contact: { email: 'lea@example.com' } } };
		expect(reminderBefore({ eventId: 'rock-25', customer })).toBe('ce@example.com : rappel pour rock-25');
	});

	it('après : la règle est dans Customer, le rappel ne la connaît pas', () => {
		const customer = new Customer('ce@example.com', new Customer('lea@example.com'));
		expect(reminder(new Order('rock-25', customer))).toBe('lea@example.com : rappel pour rock-25');
	});

	it('une chaîne de transformations n’est pas une violation', () => {
		const tickets = [
			{ seat: 'B12', cancelled: false },
			{ seat: 'B13', cancelled: true },
			{ seat: 'B14', cancelled: false },
		];
		expect(seatList(tickets)).toBe('B12, B14');
	});
});
