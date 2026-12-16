/**
 * Composition plutôt qu'héritage · Billetterie : compter les scans à l'entrée d'une salle.
 * Un billet scanné deux fois compte pour deux scans, mais pour une seule entrée.
 */

// #region contract
export interface TicketRegister {
	add(code: string): void;
	addAll(codes: readonly string[]): void;
	readonly size: number;
}
// #endregion contract

/** `addAll` passe par `add` : un détail interne, que rien n'annonce à l'extérieur. */
export class SimpleRegister implements TicketRegister {
	private readonly codes = new Set<string>();

	add(code: string): void {
		this.codes.add(code);
	}

	addAll(codes: readonly string[]): void {
		for (const code of codes) this.add(code);
	}

	get size(): number {
		return this.codes.size;
	}
}

/** Même contrat, autre détail interne : `addAll` écrit directement, sans passer par `add`. */
export class BulkRegister implements TicketRegister {
	private codes = new Set<string>();

	add(code: string): void {
		this.codes.add(code);
	}

	addAll(codes: readonly string[]): void {
		this.codes = new Set([...this.codes, ...codes]);
	}

	get size(): number {
		return this.codes.size;
	}
}

// #region inheritance
/** Fragile : le résultat dépend de la façon dont la classe de base écrit `addAll`. */
export class CountingByInheritance extends SimpleRegister {
	scans = 0;

	override add(code: string): void {
		this.scans++;
		super.add(code);
	}

	override addAll(codes: readonly string[]): void {
		this.scans += codes.length;
		super.addAll(codes); // rappelle this.add() : chaque billet est compté deux fois
	}
}
// #endregion inheritance

// #region composition
/** Solide : on contient un registre, quel qu'il soit, et on lui délègue le travail. */
export class CountingRegister implements TicketRegister {
	scans = 0;

	constructor(private readonly inner: TicketRegister) {}

	add(code: string): void {
		this.scans++;
		this.inner.add(code);
	}

	addAll(codes: readonly string[]): void {
		this.scans += codes.length;
		this.inner.addAll(codes); // s'il appelle add(), c'est le sien, pas le nôtre
	}

	get size(): number {
		return this.inner.size;
	}
}
// #endregion composition

// #region functions
/** Une règle de prix est une fonction : des centimes vers des centimes. */
export type PriceRule = (cents: number) => number;

export const student: PriceRule = (cents) => (cents * 80) / 100;
export const earlyBird: PriceRule = (cents) => cents - 500;
export const serviceFee: PriceRule = (cents) => cents + 150;

/** Les règles s'appliquent dans l'ordre de la liste. */
export function priceOf(baseCents: number, rules: readonly PriceRule[]): number {
	return rules.reduce((cents, rule) => rule(cents), baseCents);
}
// #endregion functions

// #region mixin
type Constructor<T> = new (...args: any[]) => T;

/** Un mixin reste de l'héritage : il fabrique une sous-classe de `Base`. */
export function Counting<T extends Constructor<TicketRegister>>(Base: T) {
	return class extends Base {
		scans = 0;

		override add(code: string): void {
			this.scans++;
			super.add(code);
		}
	};
}

export const CountedSimple = Counting(SimpleRegister); // addAll passe par add : compte juste
export const CountedBulk = Counting(BulkRegister); // addAll n'y passe pas : ne compte rien
// #endregion mixin
