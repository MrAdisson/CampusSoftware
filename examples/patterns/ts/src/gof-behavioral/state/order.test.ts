import { describe, expect, it } from 'vitest';
import { next, Order } from './order';

describe('State : cycle de vie d’une commande', () => {
	it('le même appel fait des choses différentes selon l’état', () => {
		const paid = new Order();
		paid.pay();
		paid.cancel();
		expect(paid.status).toBe('remboursée');

		const pending = new Order();
		pending.cancel();
		expect(pending.status).toBe('annulée');
	});

	it('les transitions interdites sont refusées', () => {
		const order = new Order();
		expect(() => order.scan()).toThrow('scan impossible : commande en attente');
		order.pay();
		order.scan();
		expect(order.status).toBe('utilisée');
		expect(() => order.cancel()).toThrow('annulation impossible : commande utilisée');
	});

	it('variante par table', () => {
		expect(next(next('pending', 'pay'), 'scan')).toBe('used');
		expect(() => next('used', 'cancel')).toThrow('transition refusée');
	});
});
