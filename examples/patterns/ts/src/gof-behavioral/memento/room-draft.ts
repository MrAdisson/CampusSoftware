/**
 * Memento · Billetterie : le brouillon d'une configuration de salle, avec points de restauration.
 * Le brouillon prend lui-même la photo de son état. L'historique garde les photos, sans les lire.
 */

// #region originator
/** Ce que voit l'historique : un nom, et de quoi revenir en arrière. Rien de l'état. */
export interface Snapshot {
	readonly label: string;
	restore(): void;
}

interface RoomState {
	readonly prices: ReadonlyMap<string, number>; // zone → centimes
	readonly blocked: ReadonlySet<string>; // places retirées de la vente
}

export class RoomDraft {
	#state: RoomState = { prices: new Map(), blocked: new Set() };

	get prices(): ReadonlyMap<string, number> {
		return this.#state.prices;
	}
	get blocked(): ReadonlySet<string> {
		return this.#state.blocked;
	}

	// Chaque changement remplace l'état, sans modifier l'ancien : les photos restent justes.
	setPrice(zone: string, cents: number): void {
		this.#state = { ...this.#state, prices: new Map(this.prices).set(zone, cents) };
	}
	blockSeat(seat: string): void {
		this.#state = { ...this.#state, blocked: new Set(this.blocked).add(seat) };
	}
	/** Arrondi à l'euro supérieur : aucun calcul ne permet de retrouver les anciens prix. */
	raisePrices(percent: number): void {
		const raise = (cents: number) => Math.ceil((cents * (100 + percent)) / 10_000) * 100;
		const prices = new Map([...this.prices].map(([zone, cents]) => [zone, raise(cents)]));
		this.#state = { ...this.#state, prices };
	}

	save(label: string): Snapshot {
		const saved = this.#state; // visible seulement depuis la fonction `restore`
		return Object.freeze({
			label,
			restore: () => {
				this.#state = saved;
			},
		});
	}
}
// #endregion originator

// #region caretaker
/** Le gardien : il sait quand sauver et quand revenir, pas ce que contient une photo. */
export class RestorePoints {
	private readonly points: Snapshot[] = [];

	constructor(
		private readonly draft: RoomDraft,
		private readonly limit = 20,
	) {}

	save(label: string): void {
		this.points.push(this.draft.save(label));
		if (this.points.length > this.limit) this.points.shift(); // la plus ancienne est oubliée
	}

	undo(): string | undefined {
		const point = this.points.pop();
		point?.restore();
		return point?.label;
	}

	get labels(): string[] {
		return this.points.map((p) => p.label);
	}
}
// #endregion caretaker

// #region history
/** Si l'état est immuable et n'a rien à cacher, une pile d'anciens états suffit. */
export interface History<T> {
	readonly past: readonly T[];
	readonly present: T;
	readonly future: readonly T[];
}

export const commit = <T>(h: History<T>, next: T): History<T> => ({
	past: [...h.past, h.present],
	present: next,
	future: [], // une nouvelle action efface ce qu'on pouvait rétablir
});

export const undo = <T>(h: History<T>): History<T> =>
	h.past.length === 0
		? h
		: { past: h.past.slice(0, -1), present: h.past.at(-1) as T, future: [h.present, ...h.future] };

export const redo = <T>(h: History<T>): History<T> =>
	h.future.length === 0
		? h
		: { past: [...h.past, h.present], present: h.future[0] as T, future: h.future.slice(1) };
// #endregion history

// #region shallow
/** Le piège : `{ ...draft }` copie le nom, mais partage la Map des prix. */
export function shallowPhoto() {
	const draft = { name: 'Grande salle', prices: new Map([['balcon', 2990]]) };
	const photo = { ...draft };
	draft.name = 'Petite salle';
	draft.prices.set('balcon', 3300);
	return photo; // le nom est l'ancien, mais le prix est le nouveau
}
// #endregion shallow
