/**
 * DRY · Billetterie : une règle écrite deux fois sans se ressembler (frais de service),
 * puis deux règles qui se ressemblent sans être la même (remboursement et échange).
 */

const sum = (prices: readonly number[]) => prices.reduce((total, cents) => total + cents, 0);

// #region duplicated
/** Panier : 5 % de frais, arrondis billet par billet. */
export function cartFees(prices: readonly number[]): number {
	return sum(prices.map((cents) => Math.round(cents * 0.05)));
}

/** Facture, écrite par quelqu'un d'autre : un vingtième du total. */
export function invoiceFees(prices: readonly number[]): number {
	return Math.round(sum(prices) / 20);
}
// #endregion duplicated

// #region single
/** La seule définition des frais : le taux, l'assiette ET l'arrondi. */
export function serviceFees(prices: readonly number[]): number {
	return Math.round((sum(prices) * 5) / 100);
}

export const cartTotal = (prices: readonly number[]) => sum(prices) + serviceFees(prices);

export const invoice = (prices: readonly number[]) => ({
	subtotal: sum(prices),
	fees: serviceFees(prices),
	total: cartTotal(prices),
});
// #endregion single

// #region flags
/** Deux règles réunies parce qu'elles disaient toutes deux « 14 jours avant ». */
export function canChange(
	kind: 'refund' | 'exchange',
	daysBefore: number,
	eventCancelled: boolean, // ne sert qu'au remboursement
	isMember: boolean, // ne sert qu'à l'échange
): boolean {
	if (kind === 'refund' && eventCancelled) return true;
	const deadline = kind === 'exchange' && isMember ? 2 : 14;
	return daysBefore >= deadline;
}
// #endregion flags

// #region inlined
export function canRefund(daysBefore: number, eventCancelled: boolean): boolean {
	return eventCancelled || daysBefore >= 14;
}

export function canExchange(daysBefore: number, isMember: boolean): boolean {
	return daysBefore >= (isMember ? 2 : 14);
}
// #endregion inlined
