import { describe, expect, it } from 'vitest';
import { buildStadium, CategoryFactory } from './stadium';

describe('Flyweight : catégories de places', () => {
	const factory = new CategoryFactory();
	const seats = buildStadium(factory, 100, 100);

	it('10 000 places, seulement 3 catégories en mémoire', () => {
		expect(seats).toHaveLength(10_000);
		expect(factory.size).toBe(3);
		expect(seats[50]?.category).toBe(seats[999]?.category); // même objet, pas une copie
	});

	it('l’état extrinsèque est fourni à l’appel', () => {
		const seat = seats[4500];
		expect(seat?.category.label(seat.row, seat.number)).toBe('Cat. 2 · rang R46, place 1 · 35 €');
	});

	it('le poids mouche est immuable', () => {
		expect(Object.isFrozen(seats[0]?.category)).toBe(true);
	});
});
