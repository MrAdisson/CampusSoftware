import { expect, test } from "vitest";
import { Booking } from "../entity/booking";
import { StayPeriod } from "../value-object/stay-period";
import { InMemoryBookingRepository } from "./in-memory-booking-repository";
import { PostgresBookingRepository } from "./postgres-booking-repository";

test("en mémoire : enregistrer, retrouver, sélectionner par critère métier", async () => {
  const repo = new InMemoryBookingRepository();
  const a = Booking.create(StayPeriod.of("2026-07-14", "2026-07-17"));
  const b = Booking.create(StayPeriod.of("2026-07-15", "2026-07-16"));
  await repo.save(a);
  await repo.save(b);
  expect((await repo.byId(a.id))?.equals(a)).toBe(true);
  expect(await repo.arrivingOn("2026-07-14")).toEqual([a]);
  expect(await repo.byId("inconnu")).toBeUndefined();
});

test("PostgreSQL : les lignes deviennent des réservations, et l'inverse", async () => {
  const calls: { sql: string; params: unknown[] }[] = [];
  const row = { id: "bk1", check_in: "2026-07-14", check_out: "2026-07-17", status: "confirmed" as const };
  const db = {
    async query<R>(sql: string, params: unknown[]) {
      calls.push({ sql, params });
      return { rows: (sql.startsWith("SELECT") ? [row] : []) as R[] };
    },
  };
  const repo = new PostgresBookingRepository(db);
  const found = await repo.byId("bk1");
  expect(found?.period.nights()).toBe(3);
  expect(calls[0]?.sql).toContain("check_in::text");
  await repo.save(found!);
  expect(calls[1]?.params).toEqual(["bk1", "2026-07-14", "2026-07-17", "confirmed"]);
});
