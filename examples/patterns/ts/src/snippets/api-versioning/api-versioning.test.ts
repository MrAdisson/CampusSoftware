import { expect, test } from "vitest";
import { forVersion } from "./api-versions";
import { readDelivery } from "./read-delivery";

const current = { id: "c3", firstName: "Ada", lastName: "Lovelace", status: "verified" };

test("a current client receives the current shape", () => {
  expect(forVersion(current, "2026-11-01")).toEqual(current);
});

test("a client from May 2026 gets `verified` back, but keeps the split name", () => {
  expect(forVersion(current, "2026-05-01")).toEqual({ id: "c3", firstName: "Ada", lastName: "Lovelace", verified: true });
});

test("a client from January 2026 gets both older shapes back", () => {
  expect(forVersion(current, "2026-01-15")).toEqual({ id: "c3", name: "Ada Lovelace", verified: true });
});

test("the tolerant reader ignores unknown fields and survives a new status", () => {
  expect(readDelivery({ id: "d1", status: "delivered", eta: "tomorrow" } as never)).toEqual({ id: "d1", status: "delivered" });
  expect(readDelivery({ id: "d2", status: "paused" })).toEqual({ id: "d2", status: "unknown" });
});
