/**
 * Iterator · Billetterie : parcourir TOUTES les commandes d'une API paginée, une par une,
 * sans que l'appelant voie les pages. Les pages ne sont chargées qu'au besoin.
 */

export type Page = { items: string[]; next: number | null };

/** Fausse API paginée : compte les appels pour vérifier la paresse. */
export class OrdersApi {
	calls = 0;
	constructor(
		private readonly total: number,
		private readonly pageSize: number,
	) {}

	page(index: number): Page {
		this.calls++;
		const start = index * this.pageSize;
		const items = Array.from({ length: Math.max(0, Math.min(this.pageSize, this.total - start)) }, (_, i) => `o-${start + i + 1}`);
		return { items, next: start + this.pageSize < this.total ? index + 1 : null };
	}
}

// #region iterator
/** Version explicite : un objet qui respecte le protocole d'itération de JavaScript. */
export class OrderIterator implements Iterator<string> {
	private buffer: string[] = [];
	private nextPage: number | null = 0;

	constructor(private readonly api: OrdersApi) {}

	next(): IteratorResult<string> {
		while (this.buffer.length === 0 && this.nextPage !== null) {
			const page = this.api.page(this.nextPage); // chargé seulement quand le tampon est vide
			this.buffer = page.items;
			this.nextPage = page.next;
		}
		const value = this.buffer.shift();
		return value === undefined ? { done: true, value: undefined } : { done: false, value };
	}

	[Symbol.iterator](): this {
		return this;
	}
}
// #endregion iterator

// #region generator
/** Version idiomatique : un générateur. Le langage écrit next() et garde l'état pour nous. */
export function* allOrders(api: OrdersApi): Generator<string> {
	for (let index: number | null = 0; index !== null; ) {
		const page = api.page(index);
		yield* page.items;
		index = page.next;
	}
}
// #endregion generator

// #region client
/** L'appelant ne voit qu'une suite de commandes : for…of, déstructuration, spread. */
export function firstOrders(orders: Iterable<string>, count: number): string[] {
	const result: string[] = [];
	for (const order of orders) {
		if (result.length === count) break; // on s'arrête : les pages suivantes ne sont jamais chargées
		result.push(order);
	}
	return result;
}
// #endregion client
