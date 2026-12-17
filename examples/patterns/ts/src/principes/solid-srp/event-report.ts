/**
 * Responsabilité unique · Billetterie : deux services lisent les mêmes billets.
 * La comptabilité verse sa part à l'organisateur, l'accueil prévoit l'affluence.
 * Les montants sont en centimes.
 */

export interface Ticket {
	price: number;
	/** late-cancelled : annulé trop tard pour être remboursé. */
	status: 'valid' | 'cancelled' | 'late-cancelled';
}

// #region before
export class EventReport {
	constructor(private readonly tickets: Ticket[]) {}

	/** Demandé par la comptabilité : la somme due à l'organisateur. */
	payout(): number {
		return this.counted().reduce((sum, t) => sum + t.price, 0);
	}

	/** Demandé par l'accueil : le nombre de personnes attendues. */
	headcount(): number {
		return this.counted().length;
	}

	// Modifié pour la comptabilité : une annulation tardive reste due.
	// L'accueil n'a rien demandé, mais son chiffre a changé aussi.
	private counted(): Ticket[] {
		return this.tickets.filter((t) => t.status !== 'cancelled');
	}
}
// #endregion before

// #region after
// #region payout
/** Ne change que si la comptabilité le demande. */
export function payout(tickets: Ticket[]): number {
	const due = tickets.filter((t) => t.status !== 'cancelled');
	return due.reduce((sum, t) => sum + t.price, 0);
}
// #endregion payout

// #region headcount
/** Ne change que si l'accueil le demande. */
export function headcount(tickets: Ticket[]): number {
	return tickets.filter((t) => t.status === 'valid').length;
}
// #endregion headcount
// #endregion after
