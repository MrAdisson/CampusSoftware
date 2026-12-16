/**
 * Proxy · Billetterie : un objet qui a la MÊME interface que le vrai, et qui contrôle l'accès à lui.
 * Deux variantes du GoF : protection (droits) et virtuel (création différée).
 */

// ── Proxy de protection ─────────────────────────────────────────────

export interface EventAdmin {
	cancel(eventId: string): string;
}

export class RealEventAdmin implements EventAdmin {
	readonly cancelled: string[] = [];
	cancel(eventId: string): string {
		this.cancelled.push(eventId);
		return `${eventId} annulé`;
	}
}

export type User = { name: string; role: 'organizer' | 'staff' };

// #region protection
/** Même interface ; vérifie le droit, puis transmet (ou refuse). */
export class GuardedEventAdmin implements EventAdmin {
	constructor(
		private readonly real: EventAdmin,
		private readonly user: User,
	) {}

	cancel(eventId: string): string {
		if (this.user.role !== 'organizer') throw new Error(`${this.user.name} : accès refusé`);
		return this.real.cancel(eventId);
	}
}
// #endregion protection

// ── Proxy virtuel ───────────────────────────────────────────────────

export interface SeatMap {
	free(section: string): number;
}

/** Le vrai objet : coûteux à construire (gros fichier, appel réseau…). */
export class LoadedSeatMap implements SeatMap {
	static loads = 0;
	private readonly data: Map<string, number>;
	constructor(venueId: string) {
		LoadedSeatMap.loads++;
		this.data = new Map([
			['fosse', venueId.length * 100],
			['balcon', 80],
		]);
	}
	free(section: string): number {
		return this.data.get(section) ?? 0;
	}
}

// #region virtual
/** Même interface ; ne crée le vrai plan qu'au premier appel, puis le réutilise. */
export class LazySeatMap implements SeatMap {
	private real: SeatMap | undefined;
	constructor(private readonly venueId: string) {}

	free(section: string): number {
		this.real ??= new LoadedSeatMap(this.venueId);
		return this.real.free(section);
	}
}
// #endregion virtual

// #region native
/** JavaScript a un Proxy natif : il intercepte lectures, écritures, appels… sur n'importe quel objet. */
export function readOnly<T extends object>(target: T): T {
	return new Proxy(target, {
		set(_, property) {
			throw new TypeError(`lecture seule : ${String(property)}`);
		},
	});
}
// #endregion native
