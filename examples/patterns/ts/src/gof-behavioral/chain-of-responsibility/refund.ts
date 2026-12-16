/**
 * Chain of Responsibility · Billetterie : qui décide d'un remboursement ?
 * Chaque maillon traite la demande, ou la transmet au suivant.
 */

export interface RefundRequest {
	orderId: string;
	amountCents: number;
	/** Négatif si l'événement est déjà passé. */
	daysBeforeEvent: number;
}

export interface Decision {
	by: string;
	approved: boolean;
}

// #region classic
export abstract class RefundHandler {
	constructor(private readonly next?: RefundHandler) {}

	/** Le premier maillon qui décide arrête la chaîne. Personne : `undefined`. */
	handle(request: RefundRequest): Decision | undefined {
		return this.decide(request) ?? this.next?.handle(request);
	}

	protected abstract decide(request: RefundRequest): Decision | undefined;
}

export class PastEvent extends RefundHandler {
	protected decide({ daysBeforeEvent }: RefundRequest): Decision | undefined {
		// Traiter n'est pas accepter : ce maillon décide, et il refuse.
		return daysBeforeEvent < 0 ? { by: 'règlement', approved: false } : undefined;
	}
}

export class SmallAmount extends RefundHandler {
	protected decide({ amountCents }: RefundRequest): Decision | undefined {
		return amountCents <= 5_000 ? { by: 'automatique', approved: true } : undefined;
	}
}

export class SupportAgent extends RefundHandler {
	protected decide({ amountCents }: RefundRequest): Decision | undefined {
		return amountCents <= 20_000 ? { by: 'support', approved: true } : undefined;
	}
}

export const refundDesk = new PastEvent(new SmallAmount(new SupportAgent()));
// #endregion classic

// #region functional
export type Handler = (request: RefundRequest) => Decision | undefined;

export const pastEvent: Handler = (r) =>
	r.daysBeforeEvent < 0 ? { by: 'règlement', approved: false } : undefined;

export const upTo =
	(limitCents: number, by: string): Handler =>
	(r) =>
		r.amountCents <= limitCents ? { by, approved: true } : undefined;

/** Les maillons ne se connaissent pas : c'est la liste qui fixe l'ordre. */
export const firstOf =
	(...handlers: Handler[]): Handler =>
	(request) => {
		for (const handler of handlers) {
			const decision = handler(request);
			if (decision) return decision;
		}
		return undefined;
	};

export const decide = firstOf(pastEvent, upTo(5_000, 'automatique'), upTo(20_000, 'support'));
// #endregion functional

// #region middleware
export type Middleware = (request: RefundRequest, next: Handler) => Decision | undefined;

/** Agit avant ET après, et transmet toujours. */
export const audit =
	(log: string[]): Middleware =>
	(request, next) => {
		log.push(`→ ${request.orderId}`);
		const decision = next(request);
		log.push(`← ${decision?.by ?? 'personne'}`);
		return decision;
	};

/** Transmet, ou coupe la chaîne en n'appelant pas `next`. */
export const rejectDuplicates = (seen = new Set<string>()): Middleware => {
	return (request, next) => {
		if (seen.has(request.orderId)) return { by: 'doublon', approved: false };
		seen.add(request.orderId);
		return next(request);
	};
};

/** Le premier de la liste est le plus à l'extérieur ; `last` est au bout. */
export const pipeline = (middlewares: Middleware[], last: Handler): Handler =>
	middlewares.reduceRight<Handler>((next, mw) => (request) => mw(request, next), last);
// #endregion middleware
