import { describe, expect, it } from 'vitest';
import { createCompactSeatRow, createSeatRow, isFreeFromOutside, LeakyRow } from './seat-row';

describe('Masquage d’information : avant, un getter qui livre la structure', () => {
	it('un champ privé n’empêche pas de vendre une place en contournant la classe', () => {
		const row = new LeakyRow(5);
		row.getSold()[2] = true; // aucune règle appliquée
		expect(isFreeFromOutside(row, 3)).toBe(false);
	});
});

// Les mêmes tests pour les deux décisions : l'appelant ne peut pas les distinguer.
describe.each([
	['ensemble de places', createSeatRow],
	['un bit par place', createCompactSeatRow],
])('Masquage d’information : %s', (_, create) => {
	it('vend une place une seule fois', () => {
		const row = create(5);
		expect(row.sell(3)).toBe(true);
		expect(row.sell(3)).toBe(false);
		expect(row.isFree(3)).toBe(false);
		expect(row.freeCount()).toBe(4);
	});

	it('refuse une place qui n’existe pas', () => {
		const row = create(5);
		expect(row.sell(0)).toBe(false);
		expect(row.sell(6)).toBe(false);
		expect(row.freeCount()).toBe(5);
	});
});
