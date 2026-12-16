/**
 * Adapter · Billetterie : brancher un SDK de paiement existant derrière NOTRE interface.
 * Le SDK (fictif) parle en euros sous forme de texte et renvoie des codes maison ;
 * l'application parle en centimes et en résultats typés.
 */

// Ce que l'application attend : l'interface cible, dans ses propres termes.
export type ChargeResult = { status: 'paid'; reference: string } | { status: 'declined'; reason: string };

export interface PaymentGateway {
	charge(orderId: string, amountCents: number): ChargeResult;
}

// Ce que le SDK fournit : on ne peut pas (ou ne veut pas) le modifier.
export class LegacyPayClient {
	makePayment(amountEuros: string, ref: string): { code: number; txn?: string; msg?: string } {
		if (Number(amountEuros) > 1000) return { code: 51, msg: 'LIMIT_EXCEEDED' };
		return { code: 0, txn: `TX-${ref}` };
	}
}

// #region adapter
/** L'adaptateur : il implémente l'interface cible et traduit vers le SDK. */
export class LegacyPayAdapter implements PaymentGateway {
	constructor(private readonly client: LegacyPayClient) {}

	charge(orderId: string, amountCents: number): ChargeResult {
		const euros = (amountCents / 100).toFixed(2); // centimes → "90.00"
		const response = this.client.makePayment(euros, orderId);
		return response.code === 0
			? { status: 'paid', reference: response.txn ?? orderId }
			: { status: 'declined', reason: DECLINE_REASONS[response.code] ?? `code ${response.code}` };
	}
}

/** La traduction des codes maison vit ici, et nulle part ailleurs. */
const DECLINE_REASONS: Record<number, string> = { 51: 'plafond dépassé', 54: 'carte expirée' };
// #endregion adapter

// #region client
/** Le code métier ne connaît que PaymentGateway : changer de prestataire ne le touche pas. */
export function payOrder(gateway: PaymentGateway, orderId: string, amountCents: number): string {
	const result = gateway.charge(orderId, amountCents);
	return result.status === 'paid' ? `Commande ${orderId} payée (${result.reference})` : `Refusé : ${result.reason}`;
}
// #endregion client
