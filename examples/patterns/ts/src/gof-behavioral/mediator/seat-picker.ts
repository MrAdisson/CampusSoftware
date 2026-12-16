/**
 * Mediator · Billetterie : l'écran de choix des places.
 * Le filtre, le plan, le compteur et le bouton ne se connaissent pas : chacun signale ce qui
 * lui arrive, et l'écran (le médiateur) décide de ce que cela change pour les autres.
 */

export type Category = 'gold' | 'silver';
export interface Seat {
	id: string;
	category: Category;
	priceCents: number;
}

// #region colleagues
/** Tout ce qu'un composant peut signaler. Il ne sait pas ce que cela va déclencher. */
export type ScreenEvent =
	| { type: 'category-chosen'; category: Category }
	| { type: 'selection-changed' }
	| { type: 'book-clicked' };
export type Notify = (event: ScreenEvent) => void;

export class CategoryFilter {
	constructor(private readonly notify: Notify) {}

	choose(category: Category): void {
		this.notify({ type: 'category-chosen', category });
	}
}

export class SeatMap {
	visible: Seat[] = [];
	selection: Seat[] = [];
	constructor(
		private readonly seats: Seat[],
		private readonly notify: Notify,
	) {}

	/** Action de l'utilisateur : elle est signalée. */
	click(seatId: string): void {
		const seat = this.visible.find((s) => s.id === seatId);
		if (!seat) return;
		this.selection = this.selection.includes(seat)
			? this.selection.filter((s) => s !== seat)
			: [...this.selection, seat];
		this.notify({ type: 'selection-changed' });
	}

	/** Ordre du médiateur : il n'est pas signalé, sinon les appels tourneraient en rond. */
	show(category: Category): void {
		this.visible = this.seats.filter((s) => s.category === category);
		this.selection = [];
	}
}

export class Counter {
	count = 0;
	totalCents = 0;

	show(selection: Seat[]): void {
		this.count = selection.length;
		this.totalCents = selection.reduce((sum, s) => sum + s.priceCents, 0);
	}
}

export class BookButton {
	enabled = false;
	constructor(private readonly notify: Notify) {}

	click(): void {
		if (this.enabled) this.notify({ type: 'book-clicked' });
	}
}
// #endregion colleagues

// #region mediator
const MAX_SEATS = 4;

/** Le médiateur : le seul à connaître tous les composants, et les règles qui les lient. */
export class SeatPicker {
	readonly filter: CategoryFilter;
	readonly map: SeatMap;
	readonly counter = new Counter();
	readonly button: BookButton;

	constructor(
		seats: Seat[],
		private readonly onBook: (seatIds: string[]) => void,
	) {
		const notify: Notify = (event) => this.react(event);
		this.filter = new CategoryFilter(notify);
		this.map = new SeatMap(seats, notify);
		this.button = new BookButton(notify);
		this.map.show('gold');
	}

	private react(event: ScreenEvent): void {
		switch (event.type) {
			case 'category-chosen':
				this.map.show(event.category); // une réservation = une seule catégorie
				this.refresh();
				break;
			case 'selection-changed':
				this.refresh();
				break;
			case 'book-clicked':
				this.onBook(this.map.selection.map((s) => s.id));
				break;
		}
	}

	private refresh(): void {
		const { selection } = this.map;
		this.counter.show(selection);
		this.button.enabled = selection.length >= 1 && selection.length <= MAX_SEATS;
	}
}
// #endregion mediator
