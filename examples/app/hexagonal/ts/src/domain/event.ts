// #region domain
/**
 * DOMAINE : le métier pur. Aucun import de framework, de base de données ou de HTTP.
 * Cette règle est vérifiée par dependency-cruiser (npm run arch).
 */
export class NotEnoughSeats extends Error {
	constructor(readonly eventId: string, readonly requested: number, readonly available: number) {
		super(`Plus assez de places pour ${eventId} : ${requested} demandées, ${available} disponibles`);
	}
}

export class Event {
	constructor(
		readonly id: string,
		readonly title: string,
		readonly capacity: number,
		readonly unitPrice: number, // centimes
		private reserved = 0,
	) {}

	get available(): number {
		return this.capacity - this.reserved;
	}

	/** La règle métier vit ici, pas dans le contrôleur ni dans la requête SQL. */
	reserve(quantity: number): void {
		if (quantity <= 0) throw new RangeError('La quantité doit être positive');
		if (quantity > this.available) throw new NotEnoughSeats(this.id, quantity, this.available);
		this.reserved += quantity;
	}

	get reservedSeats(): number {
		return this.reserved;
	}
}
// #endregion domain
