import { describe, expect, it } from 'vitest';
import { CategoryFilter, type Seat, type ScreenEvent, SeatMap, SeatPicker } from './seat-picker';

const seats: Seat[] = [
	...['A1', 'A2', 'A3', 'A4', 'A5'].map((id) => ({ id, category: 'gold' as const, priceCents: 6000 })),
	...['B1', 'B2'].map((id) => ({ id, category: 'silver' as const, priceCents: 3500 })),
];

describe('Mediator : écran de choix des places', () => {
	it('choisir une place met à jour le compteur et le bouton', () => {
		const screen = new SeatPicker(seats, () => {});
		expect(screen.button.enabled).toBe(false);

		screen.map.click('A1');
		screen.map.click('A2');
		expect(screen.counter.count).toBe(2);
		expect(screen.counter.totalCents).toBe(12_000);
		expect(screen.button.enabled).toBe(true);

		screen.map.click('A1'); // un second clic retire la place
		expect(screen.counter.totalCents).toBe(6000);
	});

	it('changer de catégorie agit sur le plan, le compteur et le bouton', () => {
		const screen = new SeatPicker(seats, () => {});
		screen.map.click('A1');
		screen.filter.choose('silver');
		expect(screen.map.visible.map((s) => s.id)).toEqual(['B1', 'B2']);
		expect(screen.counter.count).toBe(0);
		expect(screen.button.enabled).toBe(false);
	});

	it('au-delà de 4 places, le bouton se désactive', () => {
		const screen = new SeatPicker(seats, () => {});
		for (const id of ['A1', 'A2', 'A3', 'A4']) screen.map.click(id);
		expect(screen.button.enabled).toBe(true);
		screen.map.click('A5');
		expect(screen.button.enabled).toBe(false);
	});

	it('le bouton réserve la sélection, sans connaître le plan', () => {
		const booked: string[][] = [];
		const screen = new SeatPicker(seats, (ids) => booked.push(ids));
		screen.button.click(); // désactivé : rien ne part
		screen.map.click('A2');
		screen.button.click();
		expect(booked).toEqual([['A2']]);
	});

	it('un composant se teste seul, avec un faux médiateur', () => {
		const events: ScreenEvent[] = [];
		new CategoryFilter((e) => events.push(e)).choose('silver');
		const map = new SeatMap(seats, (e) => events.push(e));
		map.show('gold'); // ordre du médiateur : pas de signal en retour
		map.click('A1');
		expect(events).toEqual([{ type: 'category-chosen', category: 'silver' }, { type: 'selection-changed' }]);
	});
});
