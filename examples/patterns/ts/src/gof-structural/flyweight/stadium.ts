/**
 * Flyweight · Billetterie : un stade de dizaines de milliers de places, mais trois catégories.
 * L'état commun (catégorie, prix, couleur) est partagé ; l'état propre (rang, numéro) reste dans chaque place.
 */

// #region flyweight
/** Le poids mouche : état INTRINSÈQUE, partagé, donc immuable. */
export class SeatCategory {
	constructor(
		readonly name: string,
		readonly priceCents: number,
		readonly color: string,
	) {
		Object.freeze(this); // partagé par des milliers de places : personne ne doit le modifier
	}

	/** L'état EXTRINSÈQUE (rang, numéro) est fourni par l'appelant à chaque appel. */
	label(row: string, seat: number): string {
		return `${this.name} · rang ${row}, place ${seat} · ${this.priceCents / 100} €`;
	}
}

/** La fabrique garantit le partage : même clé → même objet. */
export class CategoryFactory {
	private readonly pool = new Map<string, SeatCategory>();

	get(name: string, priceCents: number, color: string): SeatCategory {
		const key = `${name}|${priceCents}|${color}`;
		let category = this.pool.get(key);
		if (!category) {
			category = new SeatCategory(name, priceCents, color);
			this.pool.set(key, category);
		}
		return category;
	}

	get size(): number {
		return this.pool.size;
	}
}
// #endregion flyweight

// #region context
/** Chaque place ne garde que son état propre et une RÉFÉRENCE vers sa catégorie. */
export type Seat = { row: string; number: number; category: SeatCategory };

export function buildStadium(factory: CategoryFactory, rows: number, seatsPerRow: number): Seat[] {
	const seats: Seat[] = [];
	for (let r = 0; r < rows; r++) {
		const category = categoryOfRow(factory, r);
		const row = `R${r + 1}`;
		for (let n = 1; n <= seatsPerRow; n++) seats.push({ row, number: n, category });
	}
	return seats;
}

function categoryOfRow(factory: CategoryFactory, row: number): SeatCategory {
	if (row < 10) return factory.get('Carré or', 12000, 'gold');
	if (row < 40) return factory.get('Cat. 1', 6500, 'red');
	return factory.get('Cat. 2', 3500, 'blue');
}
// #endregion context
