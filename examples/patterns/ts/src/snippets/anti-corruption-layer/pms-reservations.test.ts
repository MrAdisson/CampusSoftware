import { expect, test } from "vitest";
import { PmsReservations, translate } from "./pms-reservations";

const raw = {
  RES_NO: "004211", STAT: "CNF", ARR: "20260714", DEP: "20260717",
  GUEST: "DURAND/MARIE MME", AMT: "389.50",
};

test("traduit le modèle du PMS dans le nôtre", () => {
  expect(translate(raw)).toEqual({
    reference: "004211",
    status: "confirmed",
    checkIn: "2026-07-14",
    checkOut: "2026-07-17",
    guest: { lastName: "DURAND", firstName: "MARIE" },
    totalCents: 38950,
  });
  expect(translate({ ...raw, AMT: "0.1" }).totalCents).toBe(10);
});

test("refuse ce qu'elle ne comprend pas", () => {
  expect(() => translate({ ...raw, STAT: "WL" })).toThrow("statut PMS inconnu");
});

test("l'adaptateur appelle le PMS et ne renvoie que notre modèle", async () => {
  const calls: string[] = [];
  const pms = new PmsReservations(async (path) => { calls.push(path); return raw; });
  expect((await pms.byReference("004211")).status).toBe("confirmed");
  expect(calls).toEqual(["/api/res?no=004211"]);
});
