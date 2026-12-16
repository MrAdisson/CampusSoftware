/**
 * Bridge · Billetterie : des types de notification (confirmation, rappel…) × des canaux (e-mail, SMS…).
 * Deux hiérarchies séparées, reliées par une référence : 2 + 2 classes au lieu de 2 × 2.
 */

// #region implementation
/** Côté « implémentation » : ce qu'un canal sait faire, en primitives simples. */
export interface Channel {
	readonly maxLength: number;
	deliver(to: string, text: string): string;
}

export class EmailChannel implements Channel {
	readonly maxLength = 10_000;
	deliver(to: string, text: string): string {
		return `email → ${to} : ${text}`;
	}
}

export class SmsChannel implements Channel {
	readonly maxLength = 40;
	deliver(to: string, text: string): string {
		return `sms → ${to} : ${text}`;
	}
}
// #endregion implementation

// #region abstraction
/** Côté « abstraction » : ce qu'on veut dire. Elle tient le pont vers un canal. */
export abstract class Notification {
	constructor(protected readonly channel: Channel) {}

	protected abstract render(): string;

	send(to: string): string {
		const text = this.render();
		const fitted = text.length <= this.channel.maxLength ? text : `${text.slice(0, this.channel.maxLength - 1)}…`;
		return this.channel.deliver(to, fitted);
	}
}

export class OrderConfirmation extends Notification {
	constructor(
		channel: Channel,
		private readonly orderId: string,
		private readonly tickets: number,
	) {
		super(channel);
	}
	protected render(): string {
		return `Commande ${this.orderId} confirmée : ${this.tickets} billet(s). Présentez le QR code à l'entrée.`;
	}
}

export class EventReminder extends Notification {
	constructor(
		channel: Channel,
		private readonly eventName: string,
		private readonly hoursBefore: number,
	) {
		super(channel);
	}
	protected render(): string {
		return `${this.eventName} commence dans ${this.hoursBefore} h.`;
	}
}
// #endregion abstraction
