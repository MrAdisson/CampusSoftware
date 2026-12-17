import { expect, test } from "vitest";
import { bucket, systemFor } from "./strangler-route";

const users = Array.from({ length: 5_000 }, (_, i) => `user-${i}`);
const onNew = (share: number) => users.filter((u) => systemFor("/search", u, { "/search": share }) === "new");

test("0 sends nobody, 100 sends everybody, unknown paths stay on the old system", () => {
  expect(onNew(0)).toHaveLength(0);
  expect(onNew(100)).toHaveLength(users.length);
  expect(systemFor("/billing", "user-1", { "/search": 100 })).toBe("legacy");
});

test("the share is roughly respected", () => {
  expect(onNew(20).length / users.length).toBeCloseTo(0.2, 1);
});

test("a user stays on the same side, and increasing the share never sends anyone back", () => {
  expect(bucket("user-42")).toBe(bucket("user-42"));
  const larger = new Set(onNew(50));
  expect(onNew(5).every((u) => larger.has(u))).toBe(true);
});

test("the most specific rule wins", () => {
  const rollout = { "/rooms": 100, "/rooms/admin": 0 };
  expect(systemFor("/rooms/12", "user-1", rollout)).toBe("new");
  expect(systemFor("/rooms/admin/12", "user-1", rollout)).toBe("legacy");
});
