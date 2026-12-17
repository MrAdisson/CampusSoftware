import { expect, test } from "vitest";
import { runSaga, SagaFailed, type Step } from "./saga";

const step = (name: string, log: string[], fails = false): Step => ({
  name,
  run: async () => {
    if (fails) throw new Error("refusé");
    log.push(`+${name}`);
  },
  compensate: async () => { log.push(`-${name}`); },
});

test("tout réussit : aucune compensation", async () => {
  const log: string[] = [];
  await runSaga([step("chambre", log), step("acompte", log), step("points", log)]);
  expect(log).toEqual(["+chambre", "+acompte", "+points"]);
});

test("le paiement échoue : la chambre est libérée, en ordre inverse", async () => {
  const log: string[] = [];
  const saga = runSaga([step("chambre", log), step("acompte", log, true), step("points", log)]);
  await expect(saga).rejects.toBeInstanceOf(SagaFailed);
  expect(log).toEqual(["+chambre", "-chambre"]);
});

test("les compensations se font en ordre inverse", async () => {
  const log: string[] = [];
  await expect(
    runSaga([step("chambre", log), step("acompte", log), step("points", log, true)]),
  ).rejects.toThrow("étape « points » en échec");
  expect(log).toEqual(["+chambre", "+acompte", "-acompte", "-chambre"]);
});
