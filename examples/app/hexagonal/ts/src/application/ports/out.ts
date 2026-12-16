import type { Event } from '../../domain/event.ts';
import type { Order } from '../../domain/order.ts';

// #region port-out
/**
 * PORTS SORTANTS (driven) : ce dont l'application A BESOIN, exprimé dans SES termes.
 * Le domaine définit l'interface ; l'infrastructure l'implémente (inversion de dépendance).
 */
export interface EventRepository {
	byId(id: string): Promise<Event | undefined>;
	save(event: Event): Promise<void>;
}

export interface OrderRepository {
	save(order: Order): Promise<void>;
}

export interface Clock {
	now(): Date;
}

export interface IdGenerator {
	next(): string;
}
// #endregion port-out
