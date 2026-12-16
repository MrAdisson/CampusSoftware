import { describe, expect, it } from 'vitest';
import { InMemoryEventRepository, InMemoryOrderRepository } from '../src/adapters/out/in-memory.ts';
import { ReserveSeatsService } from '../src/application/reserve-seats.ts';
import { Event, NotEnoughSeats } from '../src/domain/event.ts';

// #region test
// L'intérêt de l'hexagonale : le cas d'usage se teste SANS HTTP ni base de données,
// en branchant des adaptateurs en mémoire sur les mêmes ports.
const fixedClock = { now: () => new Date('2027-01-01T10:00:00Z') };
const sequentialIds = () => { let n = 0; return { next: () => `order-${++n}` }; };

function setup(capacity = 10) {
	const events = new InMemoryEventRepository([new Event('jazz', 'Nuit du jazz', capacity, 4500)]);
	const orders = new InMemoryOrderRepository();
	return { orders, useCase: new ReserveSeatsService(events, orders, fixedClock, sequentialIds()) };
}

describe('Réserver des places', () => {
	it('crée une commande en attente de paiement', async () => {
		const { useCase, orders } = setup();
		expect(await useCase.execute({ eventId: 'jazz', quantity: 2 })).toEqual({ orderId: 'order-1', total: 9000 });
		expect(orders.orders[0]?.status).toBe('pending-payment');
	});

	it('refuse de vendre plus que la capacité (règle du domaine)', async () => {
		const { useCase } = setup(3);
		await useCase.execute({ eventId: 'jazz', quantity: 2 });
		await expect(useCase.execute({ eventId: 'jazz', quantity: 2 })).rejects.toBeInstanceOf(NotEnoughSeats);
	});
});
// #endregion test
