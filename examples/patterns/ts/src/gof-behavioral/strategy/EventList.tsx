/**
 * Strategy en React : la stratégie est une prop (ici, la fonction de tri).
 * Le composant ne connaît pas les critères de tri ; l'appelant les injecte.
 * C'est le même principe que `sort(compareFn)`, `<Table sortingFns>`, `filterFn`…
 */

// #region react
export interface EventSummary {
	id: string;
	title: string;
	date: string; // ISO 8601
	priceFrom: number; // centimes
}

/** La stratégie : une fonction de comparaison. */
export type SortStrategy = (a: EventSummary, b: EventSummary) => number;

export const byDate: SortStrategy = (a, b) => a.date.localeCompare(b.date);
export const byPrice: SortStrategy = (a, b) => a.priceFrom - b.priceFrom;

export function EventList({ events, sortBy }: { events: EventSummary[]; sortBy: SortStrategy }) {
	return (
		<ul>
			{[...events].sort(sortBy).map((e) => (
				<li key={e.id}>{e.title}</li>
			))}
		</ul>
	);
}

// Usage : <EventList events={events} sortBy={byPrice} />
// #endregion react
