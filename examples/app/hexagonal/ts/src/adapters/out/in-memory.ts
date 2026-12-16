import type { Clock, EventRepository, IdGenerator, OrderRepository } from '../../application/ports/out.ts';
import type { Event } from '../../domain/event.ts';
import type { Order } from '../../domain/order.ts';

// #region adapter-out
/**
 * ADAPTATEURS SORTANTS : implémentations concrètes des ports.
 * Remplaçables par PostgreSQL, Redis, une API… sans toucher au domaine ni au cas d'usage.
 */
export class InMemoryEventRepository implements EventRepository {
	private readonly events = new Map<string, Event>();
	constructor(seed: Event[] = []) {
		for (const e of seed) this.events.set(e.id, e);
	}
	async byId(id: string) {
		return this.events.get(id);
	}
	async save(event: Event) {
		this.events.set(event.id, event);
	}
}
// #endregion adapter-out

export class InMemoryOrderRepository implements OrderRepository {
	readonly orders: Order[] = [];
	async save(order: Order) {
		this.orders.push(order);
	}
}

export const systemClock: Clock = { now: () => new Date() };

export const randomIds: IdGenerator = { next: () => crypto.randomUUID() };
