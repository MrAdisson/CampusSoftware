import { describe, expect, it } from 'vitest';
import { createDatabase, CsvExporter, exportRows, JsonLinesExporter, type Writer, UserRepository } from './factories';

describe('Fabrique simple : la base choisie par l’URL', () => {
	it('le schéma de l’URL choisit l’implémentation', () => {
		expect(createDatabase('postgres://db.local/app').kind).toBe('postgres');
		expect(createDatabase('mongodb://db.local/app').kind).toBe('mongodb');
		expect(createDatabase('memory://').kind).toBe('memory');
	});

	it('le code de l’application ne change pas quand la base change', () => {
		for (const url of ['postgres://db.local/app', 'mongodb://db.local/app', 'memory://']) {
			const users = new UserRepository(createDatabase(url));
			users.add('u1', 'ada@example.com');
			expect(users.exists('u1')).toBe(true);
		}
	});

	it('une base inconnue est refusée tout de suite', () => {
		expect(() => createDatabase('oracle://db')).toThrow('Base inconnue : oracle');
	});
});

describe('Factory Method : chaque format crée son writer', () => {
	const rows = [
		{ id: 'u1', email: 'ada@example.com' },
		{ id: 'u2', email: 'alan@example.com' },
	];

	it('même code d’export, deux formats', () => {
		expect(new CsvExporter().export(rows)).toBe('id,email\nu1,ada@example.com\nu2,alan@example.com');
		expect(new JsonLinesExporter().export(rows).split('\n')).toHaveLength(2);
	});

	it('variante fonctionnelle : la fabrique en paramètre', () => {
		const counting = (): Writer => {
			let n = 0;
			return { write: () => void n++, done: () => `${n} lignes` };
		};
		expect(exportRows(rows, counting)).toBe('2 lignes');
	});
});
