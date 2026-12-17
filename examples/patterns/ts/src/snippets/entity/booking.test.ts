import { expect, test } from "vitest";
import { StayPeriod } from "../value-object/stay-period";
import { Booking } from "./booking";

test("même identifiant, même réservation, quels que soient les attributs", () => {
  const b = Booking.create(StayPeriod.of("2026-07-14", "2026-07-17"));
  const reloaded = Booking.restore(b.id, StayPeriod.of("2026-08-01", "2026-08-02"), "confirmed");
  expect(b.equals(reloaded)).toBe(true);
  expect(b.equals(Booking.create(b.period))).toBe(false);
});

test("une réservation annulée ne se décale plus", () => {
  const b = Booking.create(StayPeriod.of("2026-07-14", "2026-07-17"));
  b.reschedule(StayPeriod.of("2026-07-16", "2026-07-19"));
  expect(b.period.nights()).toBe(3);
  b.cancel();
  expect(() => b.reschedule(StayPeriod.of("2026-07-20", "2026-07-21"))).toThrow();
});
