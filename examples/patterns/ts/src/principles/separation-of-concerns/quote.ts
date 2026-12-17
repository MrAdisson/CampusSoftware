/**
 * Séparation des préoccupations · Billetterie : un devis de groupe demandé depuis
 * le terminal du guichet (« rock-25 12 »). À partir de 10 billets : 10 % de remise.
 */

// #region before
/** Lire la demande, calculer, mettre en forme, tracer : quatre préoccupations mêlées. */
export function quoteBefore(input: string, journal: string[]): string {
	const [eventId, count] = input.split(' ');
	const quantity = Number(count);
	if (!eventId || !Number.isInteger(quantity) || quantity < 1) {
		journal.push(`${input} → demande illisible`);
		return 'demande illisible';
	}
	let cents = quantity * 4500;
	if (quantity >= 10) cents -= cents / 10;
	const text = `${quantity} billets ${eventId} : ${(cents / 100).toFixed(2)} €`;
	journal.push(`${input} → ${text}`);
	return text;
}
// #endregion before

// #region after
export interface GroupRequest {
	eventId: string;
	quantity: number;
}

/** Entrée : du texte à une demande valide. */
export function parseRequest(input: string): GroupRequest | null {
	const [eventId, count] = input.split(' ');
	const quantity = Number(count);
	return eventId && Number.isInteger(quantity) && quantity >= 1 ? { eventId, quantity } : null;
}

/** Métier : la règle de prix, testable sans texte ni journal. */
export function groupPriceCents(quantity: number): number {
	const cents = quantity * 4500;
	return quantity >= 10 ? cents - cents / 10 : cents;
}

/** Sortie : la mise en forme. */
export const renderQuote = ({ eventId, quantity }: GroupRequest, cents: number): string =>
	`${quantity} billets ${eventId} : ${(cents / 100).toFixed(2)} €`;

/** L'assemblage : le seul endroit qui connaît les trois. */
export function quote(input: string): string {
	const request = parseRequest(input);
	return request ? renderQuote(request, groupPriceCents(request.quantity)) : 'demande illisible';
}
// #endregion after

// #region crosscutting
type Command = (input: string) => string;

/** Le journal enveloppe n'importe quelle commande, qui n'en sait rien. */
export const audited =
	(journal: string[], command: Command): Command =>
	(input) => {
		const output = command(input);
		journal.push(`${input} → ${output}`);
		return output;
	};
// Usage : const handle = audited(journal, quote);
// #endregion crosscutting
