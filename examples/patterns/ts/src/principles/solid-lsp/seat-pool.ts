/**
 * Substitution de Liskov · Billetterie : des contingents de places interchangeables.
 * Le contrat ne tient pas dans les types : il est dans le commentaire, et dans un test.
 */

// #region contract
export interface SeatPool {
	/** Places restantes. */
	remaining(): number;
	/** Le plus grand nombre de places qu'une commande peut prendre. */
	bookable(): number;
	/** Si 1 ≤ n ≤ bookable() : réussit, et remaining() baisse de n. */
	reserve(n: number): void;
}

export class RoomPool implements SeatPool {
	constructor(private free: number) {}
	remaining(): number {
		return this.free;
	}
	bookable(): number {
		return this.free;
	}
	reserve(n: number): void {
		if (n < 1 || n > this.free) throw new RangeError(`${n} places impossibles`);
		this.free -= n;
	}
}

/** Écrit pour n'importe quel contingent, d'après le contrat. */
export function bookGroup(pool: SeatPool, size: number): boolean {
	if (size < 1 || size > pool.bookable()) return false;
	pool.reserve(size); // ne peut pas échouer, dit le contrat
	return true;
}
// #endregion contract

// #region broken
/** Compile, mais exige plus que le contrat : 4 places au plus, sans le dire. */
export class BrokenClubPool implements SeatPool {
	constructor(private readonly room: RoomPool) {}
	remaining(): number {
		return this.room.remaining();
	}
	bookable(): number {
		return this.room.bookable(); // promet 10 places…
	}
	reserve(n: number): void {
		if (n > 4) throw new RangeError('4 places au maximum'); // … et refuse la 5e
		this.room.reserve(n);
	}
}
// #endregion broken

// #region fixed
/** La même limite, annoncée par le contrat : l'appelant n'a pas de surprise. */
export class ClubPool implements SeatPool {
	constructor(private readonly room: RoomPool) {}
	remaining(): number {
		return this.room.remaining();
	}
	bookable(): number {
		return Math.min(4, this.room.bookable());
	}
	reserve(n: number): void {
		if (n > this.bookable()) throw new RangeError(`${n} places impossibles`);
		this.room.reserve(n);
	}
}
// #endregion fixed
