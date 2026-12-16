import { describe, expect, it } from 'vitest';
import { EventStock, SoldOutBadge, Waitlist } from './stock';

describe('Observer : stock d’un événement', () => {
	it('chaque abonné réagit, sans que le stock le connaisse', () => {
		const stock = new EventStock('rock-25', 2);
		const badge = new SoldOutBadge();
		const waitlist = new Waitlist(['ana@example.com']);
		stock.subscribe(badge.update);
		stock.subscribe(waitlist.update);

		stock.sell(2);
		expect(badge.visible).toBe(true);
		expect(waitlist.sent).toEqual([]);

		stock.release(1);
		expect(badge.visible).toBe(false);
		expect(waitlist.sent).toEqual(['ana@example.com : des places pour rock-25']);
	});

	it('après désabonnement, plus de notification', () => {
		const stock = new EventStock('jazz-26', 5);
		const seen: number[] = [];
		const unsubscribe = stock.subscribe(({ available }) => seen.push(available));
		stock.sell(1);
		unsubscribe();
		stock.sell(1);
		expect(seen).toEqual([4]);
	});
});
