/**
 * Builder · Billetterie : créer la fiche d'un événement (lieu, date, capacité, tarifs…).
 * Beaucoup de champs, certains optionnels, d'autres qui s'accumulent (les tarifs),
 * et des règles à vérifier avant que l'objet existe.
 */

export interface PriceTier {
	readonly name: string;
	readonly price: number; // centimes
}

export interface EventListing {
	readonly title: string;
	readonly venue: string;
	readonly startsAt: Date;
	readonly capacity: number;
	readonly tiers: readonly PriceTier[];
	readonly minAge: number;
	readonly tags: readonly string[];
}

export class InvalidEvent extends Error {}

// #region builder
export class EventBuilder {
	private venue?: string;
	private startsAt?: Date;
	private capacity?: number;
	private readonly tiers: PriceTier[] = [];
	private minAge = 0;
	private readonly tags: string[] = [];

	constructor(private readonly title: string) {}

	at(venue: string): this {
		this.venue = venue;
		return this;
	}
	on(startsAt: Date): this {
		this.startsAt = startsAt;
		return this;
	}
	seats(capacity: number): this {
		this.capacity = capacity;
		return this;
	}
	/** Les tarifs s'accumulent : un constructeur classique ne sait pas faire ça proprement. */
	tier(name: string, price: number): this {
		this.tiers.push({ name, price });
		return this;
	}
	adultsOnly(): this {
		this.minAge = 18;
		return this;
	}
	tagged(...tags: string[]): this {
		this.tags.push(...tags);
		return this;
	}

	/** La validation a lieu une fois, ici : un EventListing invalide ne peut pas exister. */
	build(): EventListing {
		const { title, venue, startsAt, capacity } = this;
		if (!venue || !startsAt || capacity === undefined) throw new InvalidEvent('Lieu, date et capacité sont obligatoires');
		if (capacity <= 0) throw new InvalidEvent('La capacité doit être positive');
		if (this.tiers.length === 0) throw new InvalidEvent('Il faut au moins un tarif');
		return Object.freeze({ title, venue, startsAt, capacity, minAge: this.minAge, tiers: [...this.tiers], tags: [...this.tags] });
	}
}

// Usage :
// new EventBuilder('Jazz à la Villette').at('Grande Halle').on(date).seats(300)
//   .tier('standard', 4500).tier('prévente', 3600).tagged('jazz').build();
// #endregion builder

// #region options
/** L'idiome TS courant : un objet d'options nommées, avec des valeurs par défaut. */
export function createEvent(o: {
	title: string;
	venue: string;
	startsAt: Date;
	capacity: number;
	tiers: PriceTier[];
	minAge?: number;
	tags?: string[];
}): EventListing {
	if (o.capacity <= 0) throw new InvalidEvent('La capacité doit être positive');
	if (o.tiers.length === 0) throw new InvalidEvent('Il faut au moins un tarif');
	return Object.freeze({ ...o, minAge: o.minAge ?? 0, tiers: [...o.tiers], tags: [...(o.tags ?? [])] });
}
// #endregion options
