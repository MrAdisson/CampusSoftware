/**
 * State · Billetterie : une commande change de comportement selon son état.
 * en attente → payée → utilisée ; annuler donne « annulée » (non payée) ou « remboursée » (payée).
 */

// #region state
/** Chaque état décide de ce que veut dire chaque action, et de l'état suivant. */
export abstract class OrderState {
	abstract readonly name: string;
	pay(): OrderState {
		throw this.refuse('paiement');
	}
	cancel(): OrderState {
		throw this.refuse('annulation');
	}
	scan(): OrderState {
		throw this.refuse('scan');
	}
	protected refuse(action: string): Error {
		return new Error(`${action} impossible : commande ${this.name}`);
	}
}

class Pending extends OrderState {
	readonly name = 'en attente';
	override pay() {
		return new Paid();
	}
	override cancel() {
		return new Cancelled();
	}
}

class Paid extends OrderState {
	readonly name = 'payée';
	override cancel() {
		return new Refunded(); // annuler une commande payée = rembourser
	}
	override scan() {
		return new Used();
	}
}

class Used extends OrderState {
	readonly name = 'utilisée';
}
class Cancelled extends OrderState {
	readonly name = 'annulée';
}
class Refunded extends OrderState {
	readonly name = 'remboursée';
}

/** Le contexte : il délègue à son état courant, puis le remplace par celui qui est renvoyé. */
export class Order {
	private state: OrderState = new Pending();

	pay(): void {
		this.state = this.state.pay();
	}
	cancel(): void {
		this.state = this.state.cancel();
	}
	scan(): void {
		this.state = this.state.scan();
	}
	get status(): string {
		return this.state.name;
	}
}
// #endregion state

// #region table
/** Variante légère : une table de transitions. Tout le cycle de vie se lit d'un coup d'œil. */
export type Status = 'pending' | 'paid' | 'used' | 'cancelled' | 'refunded';
export type Action = 'pay' | 'cancel' | 'scan';

const TRANSITIONS: Record<Status, Partial<Record<Action, Status>>> = {
	pending: { pay: 'paid', cancel: 'cancelled' },
	paid: { cancel: 'refunded', scan: 'used' },
	used: {},
	cancelled: {},
	refunded: {},
};

export function next(status: Status, action: Action): Status {
	const to = TRANSITIONS[status][action];
	if (!to) throw new Error(`transition refusée : ${action} depuis ${status}`);
	return to;
}
// #endregion table
