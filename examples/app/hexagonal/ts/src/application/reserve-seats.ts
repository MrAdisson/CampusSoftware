import type { Order } from '../domain/order.ts';
import type { ReserveSeats } from './ports/in.ts';
import type { Clock, EventRepository, IdGenerator, OrderRepository } from './ports/out.ts';

// #region use-case
/**
 * CAS D'USAGE : orchestre le domaine à travers les ports.
 * Il ne sait pas si les événements sont en mémoire, dans PostgreSQL ou derrière une API.
 */
export class EventNotFound extends Error {}

export class ReserveSeatsService implements ReserveSeats {
	constructor(
		private readonly events: EventRepository,
		private readonly orders: OrderRepository,
		private readonly clock: Clock,
		private readonly ids: IdGenerator,
	) {}

	async execute({ eventId, quantity }: { eventId: string; quantity: number }) {
		const event = await this.events.byId(eventId);
		if (!event) throw new EventNotFound(eventId);

		event.reserve(quantity); // règle métier : dans le domaine

		const order: Order = {
			id: this.ids.next(),
			eventId,
			quantity,
			total: event.unitPrice * quantity,
			status: 'pending-payment',
			createdAt: this.clock.now(),
		};
		await this.events.save(event);
		await this.orders.save(order);
		return { orderId: order.id, total: order.total };
	}
}
// #endregion use-case
