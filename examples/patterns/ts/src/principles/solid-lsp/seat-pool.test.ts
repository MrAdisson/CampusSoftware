import { describe, expect, it } from 'vitest';
import { BrokenClubPool, ClubPool, RoomPool, type SeatPool, bookGroup } from './seat-pool';

// #region contract-test
/** Le contrat, écrit une fois, et vérifié sur chaque implémentation. */
function checkContract(create: () => SeatPool): void {
	for (let n = 1; n <= create().bookable(); n++) {
		const pool = create();
		const before = pool.remaining();
		pool.reserve(n); // ne doit pas lever d'erreur
		expect(pool.remaining()).toBe(before - n);
	}
}

describe('Contrat de SeatPool', () => {
	it('tenu par RoomPool', () => checkContract(() => new RoomPool(10)));
	it('tenu par ClubPool', () => checkContract(() => new ClubPool(new RoomPool(10))));
	it('trahi par BrokenClubPool', () => {
		expect(() => checkContract(() => new BrokenClubPool(new RoomPool(10)))).toThrow(
			'4 places au maximum',
		);
	});
});
// #endregion contract-test

describe('L’appelant', () => {
	it('obtient une réponse claire avec les contingents fidèles', () => {
		expect(bookGroup(new RoomPool(10), 6)).toBe(true);
		expect(bookGroup(new ClubPool(new RoomPool(10)), 6)).toBe(false);
		expect(bookGroup(new ClubPool(new RoomPool(10)), 4)).toBe(true);
	});

	it('reçoit une erreur imprévue avec le contingent infidèle', () => {
		expect(() => bookGroup(new BrokenClubPool(new RoomPool(10)), 6)).toThrow(RangeError);
	});
});

// #region ts-bivariance
describe('Ce que TypeScript laisse passer', () => {
	it('un paramètre de méthode plus étroit que celui du contrat', () => {
		interface Scanner {
			scan(code: string | number): string;
		}
		// Accepté : les paramètres des méthodes sont comparés dans les deux sens.
		const scanner: Scanner = { scan: (code: string) => code.toUpperCase() };
		expect(() => scanner.scan(42)).toThrow(TypeError);

		interface StrictScanner {
			scan: (code: string | number) => string;
		}
		// @ts-expect-error : refusé quand le membre est une propriété de type fonction
		const strict: StrictScanner = { scan: (code: string) => code.toUpperCase() };
		expect(strict).toBeDefined();
	});
});
// #endregion ts-bivariance
