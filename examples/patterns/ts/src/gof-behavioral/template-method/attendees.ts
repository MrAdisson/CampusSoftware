/**
 * Template Method · Billetterie : importer les participants envoyés par un partenaire.
 * Les étapes et leur ordre sont fixes ; seule la lecture du fichier change.
 */

export interface Attendee {
	name: string;
	email: string;
}

export interface Report {
	accepted: Attendee[];
	rejected: string[];
}

/** L'étape fixe : écarte les adresses invalides et les doublons (casse ignorée). */
function validate(rows: Attendee[]): Report {
	const report: Report = { accepted: [], rejected: [] };
	const seen = new Set<string>();
	for (const { name, email: rawEmail } of rows) {
		const email = rawEmail.trim().toLowerCase();
		if (!email.includes('@')) report.rejected.push(`${name} : adresse invalide`);
		else if (seen.has(email)) report.rejected.push(`${name} : doublon`);
		else {
			seen.add(email);
			report.accepted.push({ name, email });
		}
	}
	return report;
}

// #region classic
export abstract class AttendeeImport {
	/** LE template method : les étapes et leur ordre, écrits une seule fois. */
	run(raw: string): Report {
		const rows = this.parse(raw);
		const report = validate(rows); // étape fixe : invalides et doublons
		this.onImported(report);
		return report;
	}

	/** Étape abstraite : chaque format doit la fournir. */
	protected abstract parse(raw: string): Attendee[];

	/** Hook : ne fait rien par défaut, on le redéfinit si besoin. */
	protected onImported(_report: Report): void {}
}

/** Une ligne par participant : « nom;adresse ». */
export class CsvImport extends AttendeeImport {
	protected parse(raw: string): Attendee[] {
		return parseCsv(raw);
	}
}

/** Une liste copiée d'une messagerie : « Nom <adresse>, Nom <adresse> ». */
export class AddressBookImport extends AttendeeImport {
	constructor(private readonly toPartner: string[]) {
		super();
	}

	protected parse(raw: string): Attendee[] {
		return parseAddressBook(raw);
	}

	protected override onImported(report: Report): void {
		this.toPartner.push(...report.rejected); // le partenaire corrigera
	}
}
// #endregion classic

// #region functional
export type Parser = (raw: string) => Attendee[];

/** Le même squelette ; ce qui varie est un paramètre. */
export function importAttendees(raw: string, parse: Parser): Report {
	return validate(parse(raw));
}

export const parseCsv: Parser = (raw) =>
	raw.split('\n').map((line) => {
		const [name = '', email = ''] = line.split(';');
		return { name, email };
	});

export const parseAddressBook: Parser = (raw) =>
	raw.split(', ').map((entry) => {
		const [name = '', email = ''] = entry.replace('>', '').split(' <');
		return { name, email };
	});

// importAttendees(raw, parseCsv)
// #endregion functional
