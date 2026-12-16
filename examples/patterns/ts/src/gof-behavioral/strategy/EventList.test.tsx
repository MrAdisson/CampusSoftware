import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { byDate, byPrice, EventList, type EventSummary } from './EventList';

const events: EventSummary[] = [
	{ id: '1', title: 'Jazz', date: '2027-03-01', priceFrom: 3000 },
	{ id: '2', title: 'Rock', date: '2027-01-15', priceFrom: 4500 },
	{ id: '3', title: 'Opéra', date: '2027-02-10', priceFrom: 2000 },
];

describe('Strategy en React', () => {
	it('le même composant trie différemment selon la stratégie passée en prop', () => {
		expect(renderToStaticMarkup(<EventList events={events} sortBy={byDate} />)).toBe(
			'<ul><li>Rock</li><li>Opéra</li><li>Jazz</li></ul>',
		);
		expect(renderToStaticMarkup(<EventList events={events} sortBy={byPrice} />)).toBe(
			'<ul><li>Opéra</li><li>Jazz</li><li>Rock</li></ul>',
		);
	});
});
