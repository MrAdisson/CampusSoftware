import { describe, expect, it } from 'vitest';
import {
	type Booking,
	type TicketStatus,
	gateMessage,
	maxTickets,
	membersOnly,
	minAge,
	refusals,
	refusalsBefore,
} from './booking-rules';

const teenager: Booking = { quantity: 8, buyerAge: 16, member: false };

describe('Ouvert/fermé', () => {
	it('avant et après donnent les mêmes refus', () => {
		const expected = ['6 billets au maximum', 'Réservé aux 18 ans et plus'];
		expect(refusalsBefore(teenager, { adultsOnly: true })).toEqual(expected);
		expect(refusals([maxTickets(6), minAge(18)], teenager)).toEqual(expected);
	});

	it('une règle s’ajoute sans modifier refusals', () => {
		expect(refusals([maxTickets(10), membersOnly], teenager)).toEqual([
			'Prévente réservée aux abonnés',
		]);
		expect(refusals([], teenager)).toEqual([]);
	});

	it('un ensemble fermé se traite avec un switch exhaustif', () => {
		expect(gateMessage('valid')).toBe('Entrée autorisée');
		expect(gateMessage('scanned')).toBe('Billet déjà utilisé');
		expect(gateMessage('cancelled')).toBe('Billet annulé');
	});

	it('un état oublié est une erreur de compilation', () => {
		const incomplete = (status: TicketStatus): string => {
			switch (status) {
				case 'valid':
					return 'Entrée autorisée';
				default:
					// @ts-expect-error : il reste « scanned » et « cancelled »
					return status satisfies never;
			}
		};
		expect(incomplete('valid')).toBe('Entrée autorisée');
	});
});
