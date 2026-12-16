import { describe, expect, it } from 'vitest';
import { fillRate, Seat, Section } from './seating';

function row(name: string, size: number, booked = 0): Section {
	const seats = Array.from({ length: size }, (_, i) => new Seat(`${name}${i + 1}`, i < booked));
	return new Section(`Rang ${name}`).add(...seats);
}

describe('Composite : plan de salle', () => {
	const pit = new Section('Fosse').add(row('A', 10, 10), row('B', 10, 5));
	const balcony = new Section('Balcon').add(row('M', 8), new Seat('PMR-1'));
	const hall = new Section('Salle').add(pit, balcony);

	it('les opérations se propagent récursivement', () => {
		expect(hall.capacity()).toBe(29);
		expect(hall.available()).toBe(14);
	});

	it('une feuille et un arbre entier s’utilisent pareil', () => {
		expect(fillRate(pit)).toBe('75 %');
		expect(fillRate(new Seat('X', true))).toBe('100 %');
	});
});
