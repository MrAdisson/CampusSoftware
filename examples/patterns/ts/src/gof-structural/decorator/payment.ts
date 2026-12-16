/**
 * Decorator · Billetterie : ajouter journal et nouvelles tentatives à une passerelle de paiement,
 * sans toucher à la passerelle ni au code qui l'appelle. Chaque décorateur a la MÊME interface.
 */

export interface PaymentGateway {
	/** Renvoie la référence de transaction, ou lève une erreur. */
	charge(orderId: string, amountCents: number): string;
}

/** Une erreur qui vaut la peine de réessayer (délai dépassé, 503…). */
export class TransientError extends Error {}

/** Faux prestataire : échoue `failures` fois, puis réussit. */
export class FlakyGateway implements PaymentGateway {
	constructor(private failures: number) {}

	charge(orderId: string): string {
		if (this.failures-- > 0) throw new TransientError('timeout');
		return `TX-${orderId}`;
	}
}

// #region decorator
/** Décorateur 1 : trace chaque appel, puis délègue. */
export class Logging implements PaymentGateway {
	constructor(
		private readonly inner: PaymentGateway,
		private readonly log: string[],
	) {}

	charge(orderId: string, amountCents: number): string {
		this.log.push(`→ ${orderId} ${amountCents}`);
		try {
			const reference = this.inner.charge(orderId, amountCents);
			this.log.push(`← ${reference}`);
			return reference;
		} catch (error) {
			this.log.push(`✗ ${(error as Error).message}`);
			throw error;
		}
	}
}

/** Décorateur 2 : réessaie sur erreur transitoire, puis délègue. */
export class Retrying implements PaymentGateway {
	constructor(
		private readonly inner: PaymentGateway,
		private readonly attempts = 3,
	) {}

	charge(orderId: string, amountCents: number): string {
		for (let attempt = 1; ; attempt++) {
			try {
				return this.inner.charge(orderId, amountCents);
			} catch (error) {
				if (!(error instanceof TransientError) || attempt >= this.attempts) throw error;
			}
		}
	}
}
// #endregion decorator

// #region stack
/** On empile au moment de l'assemblage ; l'appelant ne voit qu'un PaymentGateway. */
export function buildGateway(provider: PaymentGateway, log: string[]): PaymentGateway {
	return new Logging(new Retrying(provider, 3), log); // un seul log par paiement
	// new Retrying(new Logging(provider, log), 3)      // un log par TENTATIVE
}
// #endregion stack
