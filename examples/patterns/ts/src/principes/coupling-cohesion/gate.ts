/**
 * Couplage · Billetterie : la billetterie exporte les billets dans un fichier,
 * le tourniquet le lit et refuse les billets déjà scannés.
 */

const rowsOf = (file: string): string[][] =>
	file
		.trim()
		.split('\n')
		.map((line) => line.split(';'));

// #region before
/** Le tourniquet connaît la POSITION du statut et le SENS du chiffre 2. */
export function admittedBefore(file: string): (string | undefined)[] {
	return rowsOf(file)
		.slice(1) // l'en-tête
		.filter((columns) => columns[2] !== '2')
		.map((columns) => columns[0]);
}
// #endregion before

// #region after
export type Status = 'valid' | 'already-scanned';
export interface Ticket {
	code: string;
	status: Status;
}

const STATUS_BY_CODE = new Map<string | undefined, Status>([
	['1', 'valid'],
	['2', 'already-scanned'],
]);

/** Le seul endroit qui connaît le format : colonnes trouvées par leur nom, chiffres traduits. */
export function readTickets(file: string): Ticket[] {
	const [header = [], ...rows] = rowsOf(file);
	const column = (name: string): number => {
		const index = header.indexOf(name);
		if (index < 0) throw new Error(`colonne absente : ${name}`);
		return index;
	};
	const codeAt = column('code');
	const statusAt = column('status');

	return rows.map((row) => {
		const status = STATUS_BY_CODE.get(row[statusAt]);
		if (!status) throw new Error(`statut inconnu : ${row[statusAt]}`);
		return { code: row[codeAt] ?? '', status };
	});
}

/** Le tourniquet ne dépend plus que de noms. */
export const admitted = (tickets: Ticket[]): string[] =>
	tickets.filter((ticket) => ticket.status === 'valid').map((ticket) => ticket.code);
// #endregion after
