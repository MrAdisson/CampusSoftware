import { describe, expect, it } from 'vitest';
import { Checkout, Inventory, Mailer, Payments, Tickets } from './checkout';

function setup(seats = 10, limitCents = 50_000) {
	const inventory = new Inventory(seats, 4500);
	const mailer = new Mailer();
	const checkout = new Checkout(inventory, new Payments(limitCents), new Tickets(), mailer);
	return { inventory, mailer, checkout };
}

describe('Facade : achat de billets', () => {
	it('une seule opération pour tout le parcours', () => {
		const { checkout, inventory, mailer } = setup();
		expect(checkout.buy('rock-25', 2, 'ana@example.com')).toEqual({ ok: true, tickets: ['rock-25-1', 'rock-25-2'] });
		expect(inventory.available).toBe(8);
		expect(mailer.sent).toEqual(['ana@example.com : Vos billets : rock-25-1, rock-25-2']);
	});

	it('refuse quand c’est complet', () => {
		const { checkout } = setup(1);
		expect(checkout.buy('rock-25', 2, 'ana@example.com')).toEqual({ ok: false, reason: 'complet' });
	});

	it('remet les places en stock si le paiement est refusé', () => {
		const { checkout, inventory, mailer } = setup(10, 5000);
		expect(checkout.buy('rock-25', 3, 'ana@example.com')).toEqual({ ok: false, reason: 'paiement refusé' });
		expect(inventory.available).toBe(10);
		expect(mailer.sent).toEqual([]);
	});

	it('les sous-systèmes restent accessibles directement', () => {
		const { inventory } = setup();
		expect(inventory.hold(1)).toBe(true);
	});
});
