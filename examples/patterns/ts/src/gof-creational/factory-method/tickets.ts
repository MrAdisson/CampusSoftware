/**
 * Factory Method · Billetterie : émettre des billets dans le bon format (PDF, wallet…).
 * L'algorithme d'émission est commun ; seule la création du billet varie.
 */

export interface Seat {
	eventId: string;
	row: string;
	number: number;
	holder: string;
}

// #region factory-method
/** Le produit : tout ce que l'émetteur sait d'un billet. */
export interface Ticket {
	readonly format: string;
	render(): string;
}

/** Le créateur : il contient la logique d'émission, mais ne sait pas quel billet créer. */
export abstract class TicketIssuer {
	/** LA factory method : chaque sous-classe décide de la classe à instancier. */
	protected abstract createTicket(seat: Seat): Ticket;

	issue(seats: Seat[]): Ticket[] {
		const [first] = seats;
		if (!first) throw new RangeError('Aucune place à émettre');
		if (seats.some((s) => s.eventId !== first.eventId)) throw new Error('Une émission concerne un seul événement');
		return seats.map((seat) => this.createTicket(seat));
	}
}

export class PdfIssuer extends TicketIssuer {
	protected createTicket(seat: Seat): Ticket {
		return new PdfTicket(seat);
	}
}

export class WalletIssuer extends TicketIssuer {
	protected createTicket(seat: Seat): Ticket {
		return new WalletPass(seat);
	}
}
// #endregion factory-method

// Les produits concrets : de simples classes qui implémentent Ticket.
export class PdfTicket implements Ticket {
	readonly format = 'pdf';
	constructor(private readonly seat: Seat) {}
	render() {
		const { eventId, row, number, holder } = this.seat;
		return `PDF · ${eventId} · rang ${row}, place ${number} · ${holder}`;
	}
}

export class WalletPass implements Ticket {
	readonly format = 'wallet';
	constructor(private readonly seat: Seat) {}
	render() {
		const { eventId, row, number } = this.seat;
		return JSON.stringify({ type: 'eventTicket', event: eventId, seat: `${row}${number}` });
	}
}


// #region functional
/** Sans héritage : la factory est une fonction passée en paramètre (composition). */
export type TicketFactory = (seat: Seat) => Ticket;

export class Issuer {
	constructor(private readonly createTicket: TicketFactory) {}

	issue(seats: Seat[]): Ticket[] {
		if (seats.length === 0) throw new RangeError('Aucune place à émettre');
		return seats.map(this.createTicket);
	}
}

/** Le choix par clé (souvent appelé « simple factory ») se fait une fois, à l'assemblage. */
export const ticketFactories = {
	pdf: (seat) => new PdfTicket(seat),
	wallet: (seat) => new WalletPass(seat),
} satisfies Record<string, TicketFactory>;
// #endregion functional
