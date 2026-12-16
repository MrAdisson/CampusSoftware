/**
 * Facade · Billetterie : acheter des billets touche quatre sous-systèmes
 * (stock, paiement, émission, e-mail). La façade offre UNE opération simple : buy().
 */

// Les sous-systèmes, chacun avec sa propre interface (simplifiés ici).
export class Inventory {
	constructor(
		private seatsLeft: number,
		readonly unitPriceCents: number,
	) {}
	hold(quantity: number): boolean {
		if (quantity > this.seatsLeft) return false;
		this.seatsLeft -= quantity;
		return true;
	}
	release(quantity: number): void {
		this.seatsLeft += quantity;
	}
	get available(): number {
		return this.seatsLeft;
	}
}

export class Payments {
	constructor(private readonly limitCents: number) {}
	/** Renvoie une référence, ou null si refusé. */
	charge(amountCents: number): string | null {
		return amountCents <= this.limitCents ? `TX-${amountCents}` : null;
	}
}

export class Tickets {
	private next = 1;
	issue(eventId: string, quantity: number): string[] {
		return Array.from({ length: quantity }, () => `${eventId}-${this.next++}`);
	}
}

export class Mailer {
	readonly sent: string[] = [];
	send(to: string, body: string): void {
		this.sent.push(`${to} : ${body}`);
	}
}

// #region facade
export type Purchase = { ok: true; tickets: string[] } | { ok: false; reason: string };

/** La façade : une opération, l'ordre des étapes et la remise en stock en cas d'échec. */
export class Checkout {
	constructor(
		private readonly inventory: Inventory,
		private readonly payments: Payments,
		private readonly tickets: Tickets,
		private readonly mailer: Mailer,
	) {}

	buy(eventId: string, quantity: number, email: string): Purchase {
		if (!this.inventory.hold(quantity)) return { ok: false, reason: 'complet' };

		const payment = this.payments.charge(quantity * this.inventory.unitPriceCents);
		if (payment === null) {
			this.inventory.release(quantity); // ne pas garder des places non payées
			return { ok: false, reason: 'paiement refusé' };
		}

		const codes = this.tickets.issue(eventId, quantity);
		this.mailer.send(email, `Vos billets : ${codes.join(', ')}`);
		return { ok: true, tickets: codes };
	}
}
// #endregion facade
