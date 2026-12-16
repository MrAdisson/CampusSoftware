/**
 * Observer · Billetterie : quand le stock d'un événement change, ceux qui sont abonnés sont prévenus.
 * Le stock ne connaît ni la liste d'attente ni le badge « Complet » : seulement des abonnés.
 */

export type StockChange = { eventId: string; available: number };
export type Listener = (change: StockChange) => void;

// #region subject
/** Le sujet : il garde ses abonnés et les prévient à chaque changement. */
export class EventStock {
	private readonly listeners = new Set<Listener>();

	constructor(
		readonly eventId: string,
		private available: number,
	) {}

	/** Renvoie la fonction de désabonnement : l'oublier, c'est une fuite mémoire. */
	subscribe(listener: Listener): () => void {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	}

	get current(): number {
		return this.available;
	}

	sell(quantity: number): void {
		if (quantity > this.available) throw new Error('stock insuffisant');
		this.available -= quantity;
		this.notify();
	}

	release(quantity: number): void {
		this.available += quantity;
		this.notify();
	}

	private notify(): void {
		const change = { eventId: this.eventId, available: this.available };
		for (const listener of [...this.listeners]) listener(change); // copie : un abonné peut se désabonner pendant l'envoi
	}
}
// #endregion subject

// #region observers
/** Deux observateurs indépendants, qui ne se connaissent pas entre eux. */
export class SoldOutBadge {
	visible = false;
	readonly update: Listener = ({ available }) => {
		this.visible = available === 0;
	};
}

export class Waitlist {
	readonly sent: string[] = [];
	constructor(private emails: string[]) {}

	readonly update: Listener = ({ eventId, available }) => {
		if (available === 0 || this.emails.length === 0) return;
		this.sent.push(...this.emails.map((email) => `${email} : des places pour ${eventId}`));
		this.emails = [];
	};
}
// #endregion observers
