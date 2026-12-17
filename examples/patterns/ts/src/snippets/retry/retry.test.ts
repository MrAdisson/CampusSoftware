import { expect, test } from "vitest";
import { retry } from "./retry";

class HttpError extends Error {
  constructor(readonly status: number) { super(`HTTP ${status}`); }
}

const failingThen = (failures: number[], result = "ok") => {
  let calls = 0;
  return { call: async () => { const s = failures[calls++]; if (s) throw new HttpError(s); return result; }, calls: () => calls };
};

const opts = (sleeps: number[], random = () => 0.5) => ({
  maxAttempts: 4, baseMs: 100, maxDelayMs: 300,
  isRetryable: (e: unknown) => e instanceof HttpError && e.status === 503,
  sleep: async (ms: number) => { sleeps.push(ms); },
  random,
});

test("réessaie les erreurs passagères, attentes plafonnées et tirées au hasard", async () => {
  const sleeps: number[] = [];
  const svc = failingThen([503, 503, 503]);
  expect(await retry(svc.call, opts(sleeps))).toBe("ok");
  expect(svc.calls()).toBe(4);
  expect(sleeps).toEqual([50, 100, 150]); // 0,5 × plafond : 100, 200, puis 300 (plafond)
});

test("abandonne après le nombre maximal de tentatives", async () => {
  const sleeps: number[] = [];
  const svc = failingThen([503, 503, 503, 503, 503]);
  await expect(retry(svc.call, opts(sleeps))).rejects.toThrow("HTTP 503");
  expect(svc.calls()).toBe(4);
});

test("ne réessaie pas une erreur définitive", async () => {
  const sleeps: number[] = [];
  const svc = failingThen([400]);
  await expect(retry(svc.call, opts(sleeps))).rejects.toThrow("HTTP 400");
  expect(svc.calls()).toBe(1);
  expect(sleeps).toEqual([]);
});
