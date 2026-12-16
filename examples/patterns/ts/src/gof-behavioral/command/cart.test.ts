import { describe, expect, it } from 'vitest';
import { AddTickets, ApplyPromo, addTickets, Cart, History } from './cart';

describe('Command : panier avec annulation', () => {
	it('exécute puis annule dans l’ordre inverse', () => {
		const cart = new Cart();
		const history = new History();
		history.run(new AddTickets(cart, 'rock-25', 2));
		history.run(new ApplyPromo(cart, 10));
		expect(history.labels).toEqual(['ajouter 2 × rock-25', 'promo 10 %']);

		expect(history.undo()).toBe('promo 10 %');
		expect(cart.discountPercent).toBe(0);
		expect(history.undo()).toBe('ajouter 2 × rock-25');
		expect(cart.lines.size).toBe(0);
		expect(history.undo()).toBeUndefined();
	});

	it('une commande garde l’état nécessaire à son annulation', () => {
		const cart = new Cart();
		const history = new History();
		history.run(new ApplyPromo(cart, 10));
		history.run(new ApplyPromo(cart, 25));
		history.undo();
		expect(cart.discountPercent).toBe(10);
	});

	it('variante fonctionnelle', () => {
		const cart = new Cart();
		const undo = addTickets(cart, 'jazz-26', 3)();
		expect(cart.lines.get('jazz-26')).toBe(3);
		undo();
		expect(cart.lines.has('jazz-26')).toBe(false);
	});
});
