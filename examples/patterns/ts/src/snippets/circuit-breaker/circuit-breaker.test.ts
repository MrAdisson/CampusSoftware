import { expect, test } from "vitest";
import { CircuitBreaker, CircuitOpenError } from "./circuit-breaker";

const failing = async () => { throw new Error("délai dépassé"); };
const ok = async () => "points";

test("s'ouvre après le seuil, puis échoue sans appeler le service", async () => {
  let t = 0;
  const breaker = new CircuitBreaker(3, 30_000, () => t);
  for (let i = 0; i < 3; i++) await expect(breaker.call(failing)).rejects.toThrow("délai dépassé");
  expect(breaker.currentState).toBe("open");
  let called = false;
  await expect(breaker.call(async () => { called = true; return "x"; })).rejects.toBeInstanceOf(CircuitOpenError);
  expect(called).toBe(false);
});

test("après le délai, un appel d'essai : il réussit, le circuit se referme", async () => {
  let t = 0;
  const breaker = new CircuitBreaker(1, 30_000, () => t);
  await expect(breaker.call(failing)).rejects.toThrow();
  t = 30_000;
  expect(await breaker.call(ok)).toBe("points");
  expect(breaker.currentState).toBe("closed");
});

test("l'appel d'essai échoue : le circuit se rouvre pour un nouveau délai", async () => {
  let t = 0;
  const breaker = new CircuitBreaker(1, 30_000, () => t);
  await expect(breaker.call(failing)).rejects.toThrow();
  t = 30_000;
  await expect(breaker.call(failing)).rejects.toThrow("délai dépassé");
  expect(breaker.currentState).toBe("open");
  t = 45_000;
  await expect(breaker.call(ok)).rejects.toBeInstanceOf(CircuitOpenError);
});

test("un succès remet le compteur à zéro", async () => {
  const breaker = new CircuitBreaker(2, 30_000, () => 0);
  await expect(breaker.call(failing)).rejects.toThrow();
  await breaker.call(ok);
  await expect(breaker.call(failing)).rejects.toThrow();
  expect(breaker.currentState).toBe("closed");
});
