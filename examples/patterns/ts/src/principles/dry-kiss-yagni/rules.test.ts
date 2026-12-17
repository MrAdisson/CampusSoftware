import { describe, expect, it } from 'vitest';
import { canChange, canExchange, canRefund, cartFees, cartTotal, invoice, invoiceFees } from './rules';

const prices = [333, 333, 333];

describe('DRY : une règle écrite deux fois finit par diverger', () => {
	it('le panier et la facture ne trouvent pas les mêmes frais', () => {
		expect(cartFees(prices)).toBe(51);
		expect(invoiceFees(prices)).toBe(50);
	});

	it('avec une seule définition, ils sont toujours d’accord', () => {
		expect(invoice(prices)).toEqual({ subtotal: 999, fees: 50, total: 1049 });
		expect(cartTotal(prices)).toBe(invoice(prices).total);
	});
});

describe('La mauvaise abstraction : revenir à deux fonctions', () => {
	it('les deux fonctions répondent comme l’ancienne, dans tous les cas', () => {
		for (let days = 0; days <= 20; days++)
			for (const cancelled of [true, false])
				for (const member of [true, false]) {
					expect(canRefund(days, cancelled)).toBe(canChange('refund', days, cancelled, member));
					expect(canExchange(days, member)).toBe(canChange('exchange', days, cancelled, member));
				}
	});
});
