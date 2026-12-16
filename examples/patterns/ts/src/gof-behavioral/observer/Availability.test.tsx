import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Availability } from './Availability';
import { EventStock } from './stock';

describe('Observer en React', () => {
	it('le composant lit l’état du sujet', () => {
		const stock = new EventStock('rock-25', 2);
		expect(renderToStaticMarkup(<Availability stock={stock} />)).toBe('<span>2 places</span>');
		stock.sell(2);
		expect(renderToStaticMarkup(<Availability stock={stock} />)).toContain('Complet');
	});
});
