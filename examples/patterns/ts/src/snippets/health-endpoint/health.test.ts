import { expect, test } from "vitest";
import { type Check, live, ready } from "./health";

const up = async () => {};
const down = async () => {
  throw new Error("connection refused");
};
const hangs = () => new Promise<void>(() => {});

test("liveness never looks at dependencies", () => {
  expect(live().status).toBe(200);
});

test("ready when every critical dependency answers", async () => {
  const response = await ready([{ name: "cache", critical: true, run: up }]);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ cache: "up" });
});

test("a critical dependency down: 503, the instance stops receiving traffic", async () => {
  const response = await ready([{ name: "cache", critical: true, run: down }]);
  expect(response.status).toBe(503);
});

test("an optional dependency down does not make the instance unready", async () => {
  const checks: Check[] = [
    { name: "cache", critical: true, run: up },
    { name: "recommendations", critical: false, run: down },
  ];
  const response = await ready(checks);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ cache: "up", recommendations: "down" });
});

test("a dependency that hangs counts as down after its timeout", async () => {
  const started = Date.now();
  const response = await ready([{ name: "cache", critical: true, run: hangs }], 50);
  expect(response.status).toBe(503);
  expect(Date.now() - started).toBeLessThan(1000);
});
