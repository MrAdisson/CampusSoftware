import { expect, test } from "vitest";
import { alertFor, burnRate, type Counts, errorBudget, type Window } from "./error-budget";

const failing = (rate: number): Counts => ({ good: 100_000 * (1 - rate), total: 100_000 });
const calm = failing(0);
const recent = (change: Partial<Record<Window, Counts>>): Record<Window, Counts> => ({
  "5m": calm,
  "30m": calm,
  "1h": calm,
  "6h": calm,
  "3d": calm,
  ...change,
});

test("99.9 % of a million allows a thousand failures", () => {
  const { allowed, remaining } = errorBudget(0.999, { good: 999_400, total: 1_000_000 });
  expect(allowed).toBeCloseTo(1000);
  expect(remaining).toBeCloseTo(0.4); // 600 failures spend 60 %
});

test("the remaining budget is negative once the objective is missed", () => {
  expect(errorBudget(0.999, { good: 998_500, total: 1_000_000 }).remaining).toBeCloseTo(-0.5);
});

test("the burn rate matches table 5-4 of the workbook", () => {
  expect(burnRate(0.999, failing(0.001))).toBeCloseTo(1);
  expect(burnRate(0.999, failing(0.01))).toBeCloseTo(10);
  expect(burnRate(0.999, failing(1))).toBeCloseTo(1000);
  expect(burnRate(0.999, { good: 0, total: 0 })).toBe(0);
});

test("each rule spends the share of the budget it announces", () => {
  const share = (rate: number, hours: number) => (rate * hours) / (30 * 24);
  expect(share(14.4, 1)).toBeCloseTo(0.02);
  expect(share(6, 6)).toBeCloseTo(0.05);
  expect(share(1, 72)).toBeCloseTo(0.1);
});

test("a fast burn wakes someone, a slow one opens a ticket", () => {
  expect(alertFor(0.999, recent({ "1h": failing(0.02), "5m": failing(0.02) }))).toBe("wake-someone");
  expect(alertFor(0.999, recent({ "3d": failing(0.002), "6h": failing(0.002) }))).toBe("open-ticket");
  expect(alertFor(0.999, recent({}))).toBe("none");
});

test("once repaired, the alert stops: the short window is calm again", () => {
  expect(alertFor(0.999, recent({ "1h": failing(0.02) }))).toBe("none");
});
