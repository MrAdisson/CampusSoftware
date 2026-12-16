/**
 * Tell, Don't Ask · Billetterie : payer une commande avec une carte cadeau.
 * La carte couvre ce qu'elle peut ; le reste se paie autrement. Expirée, elle ne couvre rien.
 */

// #region before
export interface OpenCard {
	balanceCents: number;
	expiresOn: string; // AAAA-MM-JJ
}

/** Le site interroge la carte, décide, puis modifie son solde. */
export function payOnline(card: OpenCard, totalCents: number, today: string): number {
	if (today > card.expiresOn) return 0;
	const covered = Math.min(card.balanceCents, totalCents);
	card.balanceCents -= covered;
	return covered;
}

/** Le guichet refait la même chose… et oublie l'expiration. */
export function payAtDesk(card: OpenCard, totalCents: number): number {
	const covered = Math.min(card.balanceCents, totalCents);
	card.balanceCents -= covered;
	return covered;
}
// #endregion before

// #region after
export class GiftCard {
	#balanceCents: number;
	readonly #expiresOn: string;

	constructor(balanceCents: number, expiresOn: string) {
		this.#balanceCents = balanceCents;
		this.#expiresOn = expiresOn;
	}

	/** On dit à la carte de payer. Elle applique ses règles et renvoie le montant couvert. */
	redeem(totalCents: number, today: string): number {
		if (today > this.#expiresOn) return 0;
		const covered = Math.min(this.#balanceCents, totalCents);
		this.#balanceCents -= covered;
		return covered;
	}

	/** Une question sans effet, pour l'affichage. */
	get balanceCents(): number {
		return this.#balanceCents;
	}
}
// #endregion after

// #region ask
/** Demander est normal ici : on affiche, on ne décide rien à la place de la carte. */
export const balanceLabel = (card: GiftCard): string => `Solde : ${(card.balanceCents / 100).toFixed(2)} €`;
// #endregion ask
