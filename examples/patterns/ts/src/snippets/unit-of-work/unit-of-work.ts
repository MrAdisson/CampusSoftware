// Généré depuis la fiche patterns/enterprise/unit-of-work (bloc « unit-of-work.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
// Un client SQL unique : avec `pg`, une transaction doit rester sur la même connexion
type Db = { query(sql: string, params?: unknown[]): Promise<unknown> };
type Writer<T> = (db: Db, item: T) => Promise<void>;

export class UnitOfWork {
  private readonly pending: Array<() => Promise<void>> = [];

  constructor(private readonly db: Db) {}

  registerDirty<T>(item: T, write: Writer<T>): void {
    this.pending.push(() => write(this.db, item));
  }

  async commit(): Promise<void> {
    await this.db.query("BEGIN");
    try {
      for (const write of this.pending) await write();
      await this.db.query("COMMIT");
    } catch (error) {
      await this.db.query("ROLLBACK");
      throw error;
    } finally {
      this.pending.length = 0;
    }
  }
}
