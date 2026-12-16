/**
 * Abstract Factory · Billetterie : payer via un prestataire.
 * Chaque prestataire fournit une FAMILLE d'objets qui doivent aller ensemble :
 * la session de paiement et le vérificateur de webhooks. Les mélanger est un bug.
 * (Prestataires fictifs, signatures simplifiées : seul le pattern compte ici.)
 */

// #region abstract-factory
/** Les produits abstraits. */
export interface PaymentSession {
	readonly redirectUrl: string;
}
export interface WebhookVerifier {
	verify(payload: string, signature: string): boolean;
}

/** La fabrique abstraite : une méthode de création par produit de la famille. */
export interface PaymentProvider {
	createSession(orderId: string, amount: number): PaymentSession;
	createVerifier(): WebhookVerifier;
}

/** Le client : il ne connaît que les interfaces, jamais un prestataire précis. */
export class Checkout {
	constructor(private readonly provider: PaymentProvider) {}

	start(orderId: string, amount: number): string {
		return this.provider.createSession(orderId, amount).redirectUrl;
	}

	onWebhook(payload: string, signature: string): 'accepted' | 'rejected' {
		return this.provider.createVerifier().verify(payload, signature) ? 'accepted' : 'rejected';
	}
}
// #endregion abstract-factory

// #region families
/** Famille « carte » : ses sessions et ses signatures vont ensemble. */
export const cardProvider: PaymentProvider = {
	createSession: (orderId, amount) => ({ redirectUrl: `https://pay.card.example/${orderId}?amount=${amount}` }),
	createVerifier: () => ({ verify: (payload, signature) => signature === `card-v1:${payload.length}` }),
};

/** Famille « virement ». */
export const transferProvider: PaymentProvider = {
	createSession: (orderId, amount) => ({ redirectUrl: `https://bank.example/transfer?ref=${orderId}&eur=${amount / 100}` }),
	createVerifier: () => ({ verify: (payload, signature) => signature === `bank:${payload.slice(0, 8)}` }),
};

/** Famille de test : on change toute la famille d'un coup, sans réseau. */
export const fakeProvider: PaymentProvider = {
	createSession: (orderId) => ({ redirectUrl: `/fake-payment/${orderId}` }),
	createVerifier: () => ({ verify: () => true }),
};
// #endregion families
