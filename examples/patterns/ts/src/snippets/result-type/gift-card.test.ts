import { expect, test } from "vitest";
import { type GiftCard, type GiftCardError, pay } from "./gift-card";
import { message } from "./message";

const cards: GiftCard[] = [{ code: "NOEL-2025", balance: 5000, expiresOn: "2026-12-31" }];
const today = "2026-06-01";

test("a successful payment gives the new balance", () => {
  expect(pay(cards, "NOEL-2025", 4500, today)).toEqual({ ok: true, value: 500 });
  expect(pay(cards, "NOEL-2025", 5000, today)).toEqual({ ok: true, value: 0 });
});

test("each refusal carries its own data", () => {
  expect(pay(cards, "PAQUES", 100, today)).toEqual({ ok: false, error: { kind: "unknown-code" } });
  expect(pay(cards, "NOEL-2025", 6250, today)).toEqual({
    ok: false,
    error: { kind: "insufficient-balance", missing: 1250 },
  });
});

test("the card is valid on its last day, and the first failing step wins", () => {
  expect(pay(cards, "NOEL-2025", 100, "2026-12-31").ok).toBe(true);
  expect(pay(cards, "NOEL-2025", 9999, "2027-01-01")).toEqual({
    ok: false,
    error: { kind: "expired", on: "2026-12-31" },
  });
});

test("the caller builds a message from the data alone", () => {
  expect(message(pay(cards, "NOEL-2025", 6250, today))).toContain("12.50");
  expect(message(pay(cards, "NOEL-2025", 100, "2027-01-01"))).toContain("2026-12-31");
  expect(message(pay(cards, "NOEL-2025", 4500, today))).toContain("5.00");
});

// Checked by `pnpm typecheck`: the value is out of reach until the result is tested.
export function mustNotCompile() {
  const result = pay(cards, "NOEL-2025", 100, today);
  // @ts-expect-error `value` only exists on success
  return result.value;
}

// @ts-expect-error a forgotten reason: the function no longer returns a string in every case
export function forgottenReason(error: GiftCardError): string {
  switch (error.kind) {
    case "unknown-code":
      return "unknown";
    case "expired":
      return "expired";
  }
}
