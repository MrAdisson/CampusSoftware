import { expect, test } from "vitest";
import { gateway, type Req } from "./gateway";

const seen: Req[] = [];
const service = async (req: Req) => { seen.push(req); return { status: 200 }; };
const userOf = (token?: string) => (token === "valid" ? "alice" : undefined);
const app = gateway(
  [{ prefix: "/rooms", service, isPublic: true }, { prefix: "/bookings", service }],
  userOf,
);

test("routes by prefix, rejects unknown paths and missing identity", async () => {
  expect((await app({ path: "/unknown", headers: {} })).status).toBe(404);
  expect((await app({ path: "/bookings/1", headers: {} })).status).toBe(401);
  expect((await app({ path: "/rooms", headers: {} })).status).toBe(200);
});

test("passes the verified identity to the service", async () => {
  await app({ path: "/bookings/1", headers: { authorization: "valid" } });
  expect(seen.at(-1)?.headers["x-user-id"]).toBe("alice");
});

test("a forged identity header never reaches a service", async () => {
  await app({ path: "/bookings/1", headers: { authorization: "valid", "x-user-id": "admin" } });
  expect(seen.at(-1)?.headers["x-user-id"]).toBe("alice");
  await app({ path: "/rooms", headers: { "x-user-id": "admin" } });
  expect(seen.at(-1)?.headers).not.toHaveProperty("x-user-id");
});
