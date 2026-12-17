/**
 * Factory · deux cas réels.
 * 1. Fabrique simple : l'URL de connexion choisit l'implémentation de base de données
 *    (le principe de `create_engine` en SQLAlchemy ou de `DriverManager.getConnection` en JDBC).
 * 2. Factory Method (GoF) : un export commun, dont chaque format crée son propre « writer ».
 */

// #region products
/** Ce dont le code de l'application a besoin. Il ne connaît que ce contrat. */
export type Doc = { id: string; [field: string]: string };

export interface Database {
	readonly kind: string;
	save(collection: string, doc: Doc): void;
	find(collection: string, id: string): Doc | undefined;
}

/** Faux pilotes, en mémoire, pour que l'exemple tourne sans serveur. */
class Store implements Database {
	private readonly data = new Map<string, Doc>();
	constructor(readonly kind: string) {}
	save(collection: string, doc: Doc) {
		this.data.set(`${collection}/${doc.id}`, doc);
	}
	find(collection: string, id: string) {
		return this.data.get(`${collection}/${id}`);
	}
}
export class PostgresDatabase extends Store {
	constructor(readonly url: string) {
		super('postgres');
	}
}
export class MongoDatabase extends Store {
	constructor(readonly url: string) {
		super('mongodb');
	}
}
export class InMemoryDatabase extends Store {
	constructor() {
		super('memory');
	}
}
// #endregion products

// #region simple-factory
/** Le seul endroit qui connaît les classes concrètes. Changer de base = changer d'URL. */
export function createDatabase(url: string): Database {
	const scheme = url.split('://')[0];
	switch (scheme) {
		case 'postgres':
			return new PostgresDatabase(url);
		case 'mongodb':
			return new MongoDatabase(url);
		case 'memory':
			return new InMemoryDatabase(); // pour les tests
		default:
			throw new Error(`Base inconnue : ${scheme}`);
	}
}

// Le reste de l'application ne voit que Database.
export class UserRepository {
	constructor(private readonly db: Database) {}
	add(id: string, email: string) {
		this.db.save('users', { id, email });
	}
	exists(id: string) {
		return this.db.find('users', id) !== undefined;
	}
}

// const users = new UserRepository(createDatabase(process.env.DATABASE_URL!));
// #endregion simple-factory

// #region factory-method
export interface Writer {
	write(row: Record<string, string>): void;
	done(): string;
}

/** Le code commun : il a besoin d'un writer, mais laisse la sous-classe dire lequel. */
export abstract class Exporter {
	export(rows: Record<string, string>[]): string {
		const writer = this.createWriter(); // ← la factory method
		for (const row of rows) writer.write(row);
		return writer.done();
	}

	protected abstract createWriter(): Writer;
}

export class CsvExporter extends Exporter {
	protected createWriter(): Writer {
		const lines: string[] = [];
		return {
			write: (row) => {
				if (lines.length === 0) lines.push(Object.keys(row).join(','));
				lines.push(Object.values(row).join(','));
			},
			done: () => lines.join('\n'),
		};
	}
}

export class JsonLinesExporter extends Exporter {
	protected createWriter(): Writer {
		const lines: string[] = [];
		return { write: (row) => lines.push(JSON.stringify(row)), done: () => lines.join('\n') };
	}
}
// #endregion factory-method

// #region functional
/** Sans héritage : la fabrique est un paramètre. */
export function exportRows(rows: Record<string, string>[], createWriter: () => Writer): string {
	const writer = createWriter();
	for (const row of rows) writer.write(row);
	return writer.done();
}
// #endregion functional
