/**
 * Strategy · Billetterie : calculer le total d'une réservation selon un tarif.
 * Les montants sont en centimes (entiers) pour éviter les erreurs d'arrondi.
 */

// #region before
// AVANT : chaque nouveau tarif oblige à modifier cette fonction (et ses tests).
export type PricingKind = 'standard' | 'early-bird' | 'group';

export function totalBefore(kind: PricingKind, unitPrice: number, quantity: number): number {
	switch (kind) {
		case 'standard':
			return unitPrice * quantity;
		case 'early-bird':
			return Math.round(unitPrice * quantity * 0.8);
		case 'group':
			return quantity >= 10 ? Math.round(unitPrice * quantity * 0.9) : unitPrice * quantity;
	}
}
// #endregion before

// #region strategy
/** La stratégie : un seul contrat pour tous les algorithmes de tarification. */
export interface PricingStrategy {
	readonly name: string;
	total(unitPrice: number, quantity: number): number;
}

export const standard: PricingStrategy = {
	name: 'standard',
	total: (unitPrice, quantity) => unitPrice * quantity,
};

export const earlyBird: PricingStrategy = {
	name: 'early-bird',
	total: (unitPrice, quantity) => Math.round(unitPrice * quantity * 0.8),
};

/** Une stratégie paramétrée : une fabrique qui renvoie une stratégie. */
export const group = (minSize: number, discount: number): PricingStrategy => ({
	name: `group-${minSize}`,
	total: (unitPrice, quantity) => {
		const gross = unitPrice * quantity;
		return quantity >= minSize ? Math.round(gross * (1 - discount)) : gross;
	},
});

/** Le contexte : il ne connaît que l'interface, jamais les variantes concrètes. */
export class Checkout {
	constructor(private strategy: PricingStrategy) {}

	/** La stratégie peut changer à l'exécution (ex. fin de la prévente). */
	use(strategy: PricingStrategy): void {
		this.strategy = strategy;
	}

	total(unitPrice: number, quantity: number): number {
		return this.strategy.total(unitPrice, quantity);
	}
}
// #endregion strategy

// #region functional
// En TS, une stratégie est souvent… une simple fonction. Pas d'interface, pas de classe.
export type Pricing = (unitPrice: number, quantity: number) => number;

export const pricings = {
	standard: (p, q) => p * q,
	earlyBird: (p, q) => Math.round(p * q * 0.8),
} satisfies Record<string, Pricing>;

export const totalWith = (pricing: Pricing, unitPrice: number, quantity: number) => pricing(unitPrice, quantity);
// #endregion functional
