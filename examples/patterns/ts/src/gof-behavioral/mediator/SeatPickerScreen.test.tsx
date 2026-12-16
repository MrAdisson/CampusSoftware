import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Seat } from './seat-picker';
import { SeatPickerScreen } from './SeatPickerScreen';

const gold: Seat[] = ['A1', 'A2', 'A3', 'A4', 'A5'].map((id) => ({ id, category: 'gold', priceCents: 6000 }));
const seats: Seat[] = [...gold, { id: 'B1', category: 'silver', priceCents: 3500 }];

const render = (selected: number) =>
	renderToStaticMarkup(<SeatPickerScreen seats={seats} onBook={() => {}} initialSelection={gold.slice(0, selected)} />);

describe('Mediator en React : l’état du parent règle tous les enfants', () => {
	it('le plan, le compteur et le bouton suivent la même sélection', () => {
		const html = render(2);
		expect(html.match(/aria-pressed="true"/g)).toHaveLength(2);
		expect(html).toContain('2 place(s), 120 €');
		expect(html).not.toContain('disabled');
		expect(html).not.toContain('B1'); // autre catégorie : masquée
	});

	it('le bouton est désactivé sans place, ou au-delà de 4', () => {
		expect(render(0)).toContain('disabled');
		expect(render(4)).not.toContain('disabled');
		expect(render(5)).toContain('disabled');
	});
});
