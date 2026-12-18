import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { isValidKey, type StoredKey } from "./api-keys";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const now = new Date("2026-12-18T12:00:00Z");

test("only the hash is stored, and the right key is accepted", () => {
  const keys: StoredKey[] = [{ sha256: sha256("sk_live_new") }];
  expect(isValidKey("sk_live_new", keys, now)).toBe(true);
  expect(isValidKey("sk_live_guess", keys, now)).toBe(false);
});

test("during a rotation, both keys work until the old one expires", () => {
  const keys: StoredKey[] = [
    { sha256: sha256("sk_live_new") },
    { sha256: sha256("sk_live_old"), expiresAt: new Date("2026-12-20T00:00:00Z") },
  ];
  expect(isValidKey("sk_live_old", keys, now)).toBe(true);
  expect(isValidKey("sk_live_old", keys, new Date("2026-12-21T00:00:00Z"))).toBe(false);
  expect(isValidKey("sk_live_new", keys, new Date("2026-12-21T00:00:00Z"))).toBe(true);
});
