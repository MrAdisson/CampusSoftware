/**
 * Command · Billetterie : chaque action sur le panier devient un OBJET (exécuter + annuler).
 * L'historique peut alors les exécuter, les garder, les annuler, sans savoir ce qu'elles font.
 */

/** Le récepteur : l'objet métier sur lequel les commandes agissent. */
export class Cart {
	readonly lines = new Map<string, number>();
	discountPercent = 0;

	add(eventId: string, quantity: number): void {
		this.lines.set(eventId, (this.lines.get(eventId) ?? 0) + quantity);
	}

	remove(eventId: string, quantity: number): void {
		const left = (this.lines.get(eventId) ?? 0) - quantity;
		if (left > 0) this.lines.set(eventId, left);
		else this.lines.delete(eventId);
	}
}

// #region command
export interface Command {
	readonly label: string;
	execute(): void;
	undo(): void;
}

export class AddTickets implements Command {
	readonly label: string;
	constructor(
		private readonly cart: Cart,
		private readonly eventId: string,
		private readonly quantity: number,
	) {
		this.label = `ajouter ${quantity} × ${eventId}`;
	}
	execute(): void {
		this.cart.add(this.eventId, this.quantity);
	}
	undo(): void {
		this.cart.remove(this.eventId, this.quantity);
	}
}

export class ApplyPromo implements Command {
	readonly label: string;
	private previous = 0; // l'état nécessaire pour annuler, gardé par la commande
	constructor(
		private readonly cart: Cart,
		private readonly percent: number,
	) {
		this.label = `promo ${percent} %`;
	}
	execute(): void {
		this.previous = this.cart.discountPercent;
		this.cart.discountPercent = this.percent;
	}
	undo(): void {
		this.cart.discountPercent = this.previous;
	}
}
// #endregion command

// #region invoker
/** L'invocateur : il exécute, garde l'historique et annule, sans connaître les commandes. */
export class History {
	private readonly done: Command[] = [];

	run(command: Command): void {
		command.execute();
		this.done.push(command);
	}

	undo(): string | undefined {
		const command = this.done.pop();
		command?.undo();
		return command?.label;
	}

	get labels(): string[] {
		return this.done.map((c) => c.label);
	}
}
// #endregion invoker

// #region functional
/** Variante fonctionnelle : une commande est une fonction qui agit et renvoie son annulation. */
export type Action = () => () => void;

export const addTickets =
	(cart: Cart, eventId: string, quantity: number): Action =>
	() => {
		cart.add(eventId, quantity);
		return () => cart.remove(eventId, quantity);
	};
// #endregion functional
