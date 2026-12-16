import { describe, expect, it } from 'vitest';
import { Checkout, earlyBird, group, pricings, standard, totalBefore, totalWith, type PricingStrategy } from './pricing';

describe('Strategy : tarification', () => {
	it('donne le même résultat que la version à switch', () => {
		expect(new Checkout(standard).total(5000, 3)).toBe(totalBefore('standard', 5000, 3));
		expect(new Checkout(earlyBird).total(5000, 3)).toBe(totalBefore('early-bird', 5000, 3));
		expect(new Checkout(group(10, 0.1)).total(5000, 12)).toBe(totalBefore('group', 5000, 12));
	});

	it("ajoute un tarif SANS modifier Checkout (Open/Closed)", () => {
		// Nouveau besoin métier : tarif étudiant, 5 € de remise par billet.
		const student: PricingStrategy = { name: 'student', total: (p, q) => Math.max(0, p - 500) * q };
		expect(new Checkout(student).total(5000, 2)).toBe(9000);
	});

	it('change de stratégie à l’exécution', () => {
		const checkout = new Checkout(earlyBird);
		expect(checkout.total(5000, 1)).toBe(4000);
		checkout.use(standard); // fin de la prévente
		expect(checkout.total(5000, 1)).toBe(5000);
	});

	it('forme fonctionnelle : une fonction suffit', () => {
		expect(totalWith(pricings.earlyBird, 5000, 2)).toBe(8000);
	});
});
