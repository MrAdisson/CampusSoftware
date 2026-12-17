import { expect, test } from "vitest";
import { UnitOfWork } from "./unit-of-work";

const fakeDb = (failOn?: string) => {
  const log: string[] = [];
  return {
    log,
    async query(sql: string) {
      log.push(sql);
      if (sql === failOn) throw new Error(`échec : ${sql}`);
    },
  };
};

test("tout est écrit dans une seule transaction", async () => {
  const db = fakeDb();
  const uow = new UnitOfWork(db);
  uow.registerDirty("résa", async (d, x) => { await d.query(`UPDATE ${x}`); });
  uow.registerDirty("facture", async (d, x) => { await d.query(`UPDATE ${x}`); });
  await uow.commit();
  expect(db.log).toEqual(["BEGIN", "UPDATE résa", "UPDATE facture", "COMMIT"]);
});

test("une écriture échoue : ROLLBACK, et l'erreur remonte", async () => {
  const db = fakeDb("UPDATE chambre");
  const uow = new UnitOfWork(db);
  uow.registerDirty("résa", async (d, x) => { await d.query(`UPDATE ${x}`); });
  uow.registerDirty("chambre", async (d, x) => { await d.query(`UPDATE ${x}`); });
  await expect(uow.commit()).rejects.toThrow("échec");
  expect(db.log).toEqual(["BEGIN", "UPDATE résa", "UPDATE chambre", "ROLLBACK"]);
});
