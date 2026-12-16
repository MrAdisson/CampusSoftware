import { describe, expect, it } from 'vitest';
import { allOrders, firstOrders, OrderIterator, OrdersApi } from './orders';

describe('Iterator : API paginée', () => {
	it('parcourt toutes les pages comme une seule suite', () => {
		expect([...new OrderIterator(new OrdersApi(7, 3))]).toEqual(['o-1', 'o-2', 'o-3', 'o-4', 'o-5', 'o-6', 'o-7']);
		expect([...allOrders(new OrdersApi(7, 3))]).toHaveLength(7);
	});

	it('ne charge que les pages nécessaires', () => {
		const api = new OrdersApi(1000, 50);
		expect(firstOrders(allOrders(api), 3)).toEqual(['o-1', 'o-2', 'o-3']);
		expect(api.calls).toBe(1);

		const api2 = new OrdersApi(1000, 50);
		firstOrders(new OrderIterator(api2), 60);
		expect(api2.calls).toBe(2);
	});

	it('gère une liste vide', () => {
		expect([...allOrders(new OrdersApi(0, 10))]).toEqual([]);
	});
});
