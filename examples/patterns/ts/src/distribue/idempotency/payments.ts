/**
 * Idempotence · Billetterie : un paiement rejoué avec la même clé ne débite qu'une fois.
 * Le `KeyStore` en mémoire tient le rôle d'une table dont la clé est unique.
 */

export interface PaymentRequest {
	readonly orderId: string;
	readonly amountCents: number;
}

export interface Payment {
	readonly id: string;
	readonly amountCents: number;
}

/** Le prestataire de paiement. Lui aussi reçoit la clé, et reconnaît donc un rejeu. */
export interface Gateway {
	charge(key: string, request: PaymentRequest): Promise<Payment>;
}

// #region outcome
export type Outcome =
	| { readonly status: 'paid'; readonly payment: Payment }
	| { readonly status: 'in-progress' } // HTTP 409 : la première requête tourne encore
	| { readonly status: 'mismatch' }; // HTTP 422 : même clé, autre contenu
// #endregion outcome

interface Row {
	readonly request: PaymentRequest;
	running: boolean;
	payment?: Payment;
}

const sameRequest = (a: PaymentRequest, b: PaymentRequest) =>
	a.orderId === b.orderId && a.amountCents === b.amountCents;

// #region keys
export class KeyStore {
	private readonly rows = new Map<string, Row>();

	/** Réserve la clé. `undefined` : elle est à nous, il faut exécuter l'opération. */
	claim(key: string, request: PaymentRequest): Outcome | undefined {
		const row = this.rows.get(key);
		if (!row) {
			this.rows.set(key, { request, running: true });
			return undefined;
		}
		if (!sameRequest(row.request, request)) return { status: 'mismatch' };
		if (row.payment) return { status: 'paid', payment: row.payment };
		if (row.running) return { status: 'in-progress' };
		row.running = true; // tentative précédente interrompue : on la reprend
		return undefined;
	}

	complete(key: string, payment: Payment): void {
		const row = this.rows.get(key);
		if (row) row.payment = payment;
	}

	release(key: string): void {
		const row = this.rows.get(key);
		if (row) row.running = false;
	}
}
// #endregion keys

// #region charge
export class PaymentApi {
	constructor(
		private readonly keys: KeyStore,
		private readonly gateway: Gateway,
	) {}

	async charge(key: string, request: PaymentRequest): Promise<Outcome> {
		const known = this.keys.claim(key, request); // AVANT l'effet, jamais après
		if (known) return known;
		try {
			const payment = await this.gateway.charge(key, request);
			this.keys.complete(key, payment);
			return { status: 'paid', payment };
		} catch (error) {
			// A-t-on débité ? On ne sait pas. Reprendre est sans danger
			// seulement parce que le prestataire reçoit la même clé.
			this.keys.release(key);
			throw error;
		}
	}
}
// #endregion charge
