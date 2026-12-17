import { expect, test } from "vitest";
import { type Booking, freeCancellation, isConfirmed, not, or } from "./booking-specs";

const now = new Date("2026-07-01T12:00:00Z");
const booking = (over: Partial<Booking> = {}): Booking => ({
  status: "confirmed",
  rate: "flexible",
  checkIn: new Date("2026-07-10T15:00:00Z"),
  ...over,
});

test("annulation gratuite : confirmée, flexible, arrivée dans plus de 48 h", () => {
  const spec = freeCancellation(now);
  expect(spec(booking())).toBe(true);
  expect(spec(booking({ rate: "non-refundable" }))).toBe(false);
  expect(spec(booking({ status: "cancelled" }))).toBe(false);
  expect(spec(booking({ checkIn: new Date("2026-07-03T11:59:59Z") }))).toBe(false);
  expect(spec(booking({ checkIn: new Date("2026-07-03T12:00:00Z") }))).toBe(true);
});

test("sélection et combinaisons", () => {
  const list = [booking(), booking({ rate: "non-refundable" }), booking({ status: "cancelled" })];
  expect(list.filter(freeCancellation(now))).toHaveLength(1);
  expect(list.filter(not(isConfirmed))).toHaveLength(1);
  expect(list.filter(or(not(isConfirmed), freeCancellation(now)))).toHaveLength(2);
});
