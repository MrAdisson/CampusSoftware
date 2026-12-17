/**
 * Loi de Déméter · Billetterie : envoyer le rappel d'un événement à l'acheteur.
 * Un comité d'entreprise désigne un contact, qui doit recevoir les messages à sa place.
 */

// #region before
export interface OpenCustomer {
	contact: { email: string };
	delegate?: OpenCustomer;
}
export interface OpenOrder {
	eventId: string;
	customer: OpenCustomer;
}

/** Trois objets traversés. Qui pense au contact désigné ? Chaque appelant doit y penser. */
export const reminderBefore = (order: OpenOrder): string =>
	`${order.customer.contact.email} : rappel pour ${order.eventId}`;
// #endregion before

// #region after
export class Customer {
	constructor(
		private readonly email: string,
		private readonly delegate?: Customer,
	) {}

	/** Le client sait qui doit recevoir ses messages. */
	notificationEmail(): string {
		return this.delegate?.notificationEmail() ?? this.email;
	}
}

export class Order {
	constructor(
		readonly eventId: string,
		private readonly customer: Customer,
	) {}

	notificationEmail(): string {
		return this.customer.notificationEmail();
	}
}

/** Un seul interlocuteur : la commande reçue en paramètre. */
export const reminder = (order: Order): string => `${order.notificationEmail()} : rappel pour ${order.eventId}`;
// #endregion after

// #region allowed
export interface Ticket {
	seat: string;
	cancelled: boolean;
}

/** Trois appels enchaînés, aucune violation : chacun rend une valeur neuve, créée pour nous. */
export const seatList = (tickets: Ticket[]): string =>
	tickets
		.filter((ticket) => !ticket.cancelled)
		.map((ticket) => ticket.seat)
		.join(', ');
// #endregion allowed
