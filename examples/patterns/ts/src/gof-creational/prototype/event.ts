/**
 * Prototype · Billetterie : dupliquer un événement existant pour créer la date suivante
 * d'une tournée. On copie un modèle déjà configuré au lieu de tout reconstruire.
 */

export interface PriceTier {
	name: string;
	price: number; // centimes
}

// #region before
// AVANT : une copie superficielle partage les objets imbriqués.
export function shallowDuplicate(event: TourDate): TourDate {
	return Object.assign(Object.create(Object.getPrototypeOf(event)), event);
}
// #endregion before

// #region prototype
export class TourDate {
	constructor(
		public city: string,
		public date: string,
		public capacity: number,
		public tiers: PriceTier[],
		public tags: string[],
	) {}

	/**
	 * Le prototype sait se copier lui-même, y compris ses champs privés ou imbriqués.
	 * L'appelant n'a pas besoin de connaître la classe concrète ni sa structure.
	 */
	clone(changes: Partial<Pick<TourDate, 'city' | 'date' | 'capacity'>> = {}): TourDate {
		return new TourDate(
			changes.city ?? this.city,
			changes.date ?? this.date,
			changes.capacity ?? this.capacity,
			this.tiers.map((t) => ({ ...t })), // copie profonde de ce qui est modifiable
			[...this.tags],
		);
	}
}

// Usage : const lyon = paris.clone({ city: 'Lyon', date: '2027-07-02', capacity: 800 });
// #endregion prototype
