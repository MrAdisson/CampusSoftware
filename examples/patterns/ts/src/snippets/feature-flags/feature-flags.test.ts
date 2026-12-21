import { expect, test } from "vitest";
import { decisions } from "./decisions";
import { bucket, type Flags, isOn } from "./flags";
import { overdue, registry } from "./registry";

const customers = Array.from({ length: 10_000 }, (_, i) => `customer-${i}`);
const at = (percent: number): Flags => ({ "express-delivery": { enabled: true, percent } });
const served = (percent: number) =>
  customers.filter((id) => isOn(at(percent), "express-delivery", id));

test("off, unknown or 0 % keeps the current behaviour", () => {
  const off: Flags = { "express-delivery": { enabled: false, percent: 100, team: ["ana"] } };
  expect(isOn(off, "express-delivery", "ana")).toBe(false);
  expect(isOn({}, "express-delivery", "ana")).toBe(false);
  expect(served(0)).toEqual([]);
  expect(served(100)).toHaveLength(customers.length);
});

test("the team sees the feature before any customer", () => {
  const flags: Flags = { "express-delivery": { enabled: true, percent: 0, team: ["ana"] } };
  expect(isOn(flags, "express-delivery", "ana")).toBe(true);
  expect(isOn(flags, "express-delivery", "customer-1")).toBe(false);
});

test("about 5 % of customers are served, and they keep the feature at 25 %", () => {
  const few = served(5);
  expect(few.length).toBeGreaterThan(400);
  expect(few.length).toBeLessThan(600);
  const more = new Set(served(25));
  expect(few.every((id) => more.has(id))).toBe(true);
});

test("another flag picks other customers", () => {
  const first = served(5);
  const again = first.filter((id) => bucket("new-basket", id) < 5);
  expect(again.length).toBeLessThan(first.length / 4);
});

test("a decision can add its own rule without touching the callers", () => {
  const { offerExpressDelivery, suggestProducts } = decisions(at(100), "customer-1");
  expect(offerExpressDelivery("75011")).toBe(true);
  expect(offerExpressDelivery("69003")).toBe(false);
  expect(suggestProducts()).toBe(false);
});

test("a flag past its end date is reported, an ops flag never is", () => {
  expect(overdue(registry, "2027-03-31")).toEqual([]);
  expect(overdue(registry, "2027-04-01")).toEqual(["express-delivery"]);
});
