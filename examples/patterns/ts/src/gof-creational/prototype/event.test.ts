import { describe, expect, it } from 'vitest';
import { shallowDuplicate, TourDate } from './event';

const paris = () =>
	new TourDate('Paris', '2027-06-21', 1200, [{ name: 'standard', price: 4500 }, { name: 'prévente', price: 3600 }], ['jazz']);

describe('Prototype : dupliquer une date de tournée', () => {
	it('la copie superficielle partage les tarifs avec l’original', () => {
		const original = paris();
		const copy = shallowDuplicate(original);
		copy.city = 'Lyon';
		copy.tiers[0]!.price = 3900; // on baisse le prix à Lyon…
		expect(original.city).toBe('Paris');
		expect(original.tiers[0]!.price).toBe(3900); // …et Paris change aussi : c'est le bug.
	});

	it('clone() rend une copie indépendante, avec les changements demandés', () => {
		const original = paris();
		const lyon = original.clone({ city: 'Lyon', date: '2027-07-02', capacity: 800 });
		lyon.tiers[0]!.price = 3900;
		lyon.tags.push('plein air');
		expect(original.tiers[0]!.price).toBe(4500);
		expect(original.tags).toEqual(['jazz']);
		expect(lyon).toBeInstanceOf(TourDate);
		expect(lyon.capacity).toBe(800);
	});
});
