import { describe, expect, it } from 'vitest';
import {
	AddressBookImport,
	type Attendee,
	AttendeeImport,
	CsvImport,
	importAttendees,
	parseAddressBook,
	parseCsv,
	type Report,
} from './attendees';

const CSV = `Ada Lovelace;ada@example.com
Alan Turing;ALAN@example.com
Grace Hopper;grace.example.com
Ada L.;ada@example.com`;

const ADDRESS_BOOK =
	'Ada Lovelace <ada@example.com>, Alan Turing <ALAN@example.com>, ' +
	'Grace Hopper <grace.example.com>, Ada L. <ada@example.com>';

const EXPECTED: Report = {
	accepted: [
		{ name: 'Ada Lovelace', email: 'ada@example.com' },
		{ name: 'Alan Turing', email: 'alan@example.com' },
	],
	rejected: ['Grace Hopper : adresse invalide', 'Ada L. : doublon'],
};

describe('Template Method : import de participants', () => {
	it('deux formats, les mêmes étapes, le même rapport', () => {
		expect(new CsvImport().run(CSV)).toEqual(EXPECTED);
		expect(new AddressBookImport([]).run(ADDRESS_BOOK)).toEqual(EXPECTED);
	});

	it('le hook redéfini est appelé à la fin ; sans lui, l’import marche aussi', () => {
		const toPartner: string[] = [];
		new AddressBookImport(toPartner).run(ADDRESS_BOOK);
		expect(toPartner).toEqual(EXPECTED.rejected);
	});

	it('la classe de base appelle la sous-classe, dans un ordre fixe', () => {
		const calls: string[] = [];
		class Spy extends AttendeeImport {
			protected parse(): Attendee[] {
				calls.push('parse');
				return [];
			}
			protected override onImported(): void {
				calls.push('onImported');
			}
		}
		new Spy().run('');
		expect(calls).toEqual(['parse', 'onImported']);
	});

	it('par composition : même rapport, la lecture est un paramètre', () => {
		expect(importAttendees(CSV, parseCsv)).toEqual(EXPECTED);
		expect(importAttendees(ADDRESS_BOOK, parseAddressBook)).toEqual(EXPECTED);
	});

	it('une ligne sans adresse est signalée, pas perdue', () => {
		const { rejected } = importAttendees('Ada Lovelace', parseCsv);
		expect(rejected).toEqual(['Ada Lovelace : adresse invalide']);
	});
});

describe('Template Method : pièges', () => {
	it('TypeScript n’empêche pas de redéfinir le squelette', () => {
		class Shortcut extends CsvImport {
			override run(raw: string): Report {
				return { accepted: this.parse(raw), rejected: [] }; // plus aucun contrôle
			}
		}
		expect(new Shortcut().run(CSV).accepted).toHaveLength(4);
	});

	it('une étape appelée dans le constructeur voit un objet à moitié construit', () => {
		abstract class Eager {
			readonly label: string;
			constructor() {
				this.label = this.describe(); // trop tôt
			}
			protected abstract describe(): string;
		}
		class Csv extends Eager {
			private readonly separator = ';';
			protected describe(): string {
				return `séparateur ${this.separator}`;
			}
		}
		expect(new Csv().label).toBe('séparateur undefined');
	});
});
