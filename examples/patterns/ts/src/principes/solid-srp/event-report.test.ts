import { describe, expect, it } from 'vitest';
import { EventReport, headcount, payout, type Ticket } from './event-report';

const tickets: Ticket[] = [
	{ price: 4500, status: 'valid' },
	{ price: 4500, status: 'valid' },
	{ price: 4500, status: 'late-cancelled' },
	{ price: 4500, status: 'cancelled' },
];

describe('Responsabilité unique', () => {
	it('avant : la règle de la comptabilité fausse le chiffre de l’accueil', () => {
		const report = new EventReport(tickets);
		expect(report.payout()).toBe(13500); // juste : l'annulation tardive reste due
		expect(report.headcount()).toBe(3); // faux : seules 2 personnes viendront
	});

	it('après : chaque service a sa règle', () => {
		expect(payout(tickets)).toBe(13500);
		expect(headcount(tickets)).toBe(2);
	});
});
