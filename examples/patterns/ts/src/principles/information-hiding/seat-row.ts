/**
 * Masquage d'information · Billetterie : une rangée de places numérotées à partir de 1.
 * La décision à cacher : comment on retient les places vendues.
 */

// #region leaky
/** Le champ est privé, mais le getter livre la décision : une case par place, la case 0 = place 1. */
export class LeakyRow {
	private readonly sold: boolean[];

	constructor(size: number) {
		this.sold = Array<boolean>(size).fill(false);
	}

	getSold(): boolean[] {
		return this.sold;
	}
}

// Chez l'appelant : le tableau et son décalage d'indice font désormais partie du contrat.
export const isFreeFromOutside = (row: LeakyRow, seat: number): boolean => !row.getSold()[seat - 1];
// #endregion leaky

// #region hidden
/** Ce que les autres modules connaissent : des questions et des actions, aucun format. */
export interface SeatRow {
	isFree(seat: number): boolean;
	/** Renvoie false si la place n'existe pas ou est déjà vendue. */
	sell(seat: number): boolean;
	freeCount(): number;
}

/** Première décision : un ensemble des places vendues. */
export function createSeatRow(size: number): SeatRow {
	const sold = new Set<number>();
	const isFree = (seat: number) => seat >= 1 && seat <= size && !sold.has(seat);
	return {
		isFree,
		sell(seat) {
			if (!isFree(seat)) return false;
			sold.add(seat);
			return true;
		},
		freeCount: () => size - sold.size,
	};
}
// #endregion hidden

// #region swapped
/** La décision change (un bit par place) ; SeatRow et tous ses appelants restent tels quels. */
export function createCompactSeatRow(size: number): SeatRow {
	let sold = 0n;
	let free = size;
	const bit = (seat: number) => 1n << BigInt(seat - 1);
	const isFree = (seat: number) => seat >= 1 && seat <= size && (sold & bit(seat)) === 0n;
	return {
		isFree,
		sell(seat) {
			if (!isFree(seat)) return false;
			sold |= bit(seat);
			free -= 1;
			return true;
		},
		freeCount: () => free,
	};
}
// #endregion swapped
