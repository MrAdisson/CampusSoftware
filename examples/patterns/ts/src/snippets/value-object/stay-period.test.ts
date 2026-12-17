import { expect, test } from "vitest";
import { StayPeriod } from "./stay-period";

test("égalité par valeur, validation, calculs", () => {
  const a = StayPeriod.of("2026-07-14", "2026-07-17");
  expect(a.nights()).toBe(3);
  expect(a.equals(StayPeriod.of("2026-07-14", "2026-07-17"))).toBe(true);
  expect(a === StayPeriod.of("2026-07-14", "2026-07-17")).toBe(false);
  expect(a.overlaps(StayPeriod.of("2026-07-16", "2026-07-20"))).toBe(true);
  expect(a.overlaps(StayPeriod.of("2026-07-17", "2026-07-20"))).toBe(false);
  expect(() => StayPeriod.of("2026-07-17", "2026-07-14")).toThrow(RangeError);
  expect(() => StayPeriod.of("2026-7-1", "2026-07-14")).toThrow(RangeError);
});

test("le bug d'aliasing décrit par la fiche : copier un objet partage le même Date", () => {
  const booking = { checkIn: new Date("2026-07-14"), checkOut: new Date("2026-07-17") };
  const extended = { ...booking };
  extended.checkOut.setDate(extended.checkOut.getDate() + 2);
  expect(booking.checkOut.toISOString().slice(0, 10)).toBe("2026-07-19");
});
