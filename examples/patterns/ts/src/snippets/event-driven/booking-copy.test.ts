import { expect, test } from "vitest";
import { BookingCopy } from "./booking-copy";

const event = (version: number, room: string, checkOut = "2026-07-17") => ({
  bookingId: "bk1", version, room, checkOut,
});

test("un doublon ne change rien", () => {
  const copy = new BookingCopy();
  expect(copy.apply(event(1, "204"))).toBe(true);
  expect(copy.apply(event(1, "204"))).toBe(false);
  expect(copy.roomsToCleanOn("2026-07-17")).toEqual(["204"]);
});

test("un événement arrivé en retard n'écrase pas une version plus récente", () => {
  const copy = new BookingCopy();
  copy.apply(event(1, "204"));
  copy.apply(event(3, "310", "2026-07-18"));
  expect(copy.apply(event(2, "207"))).toBe(false);
  expect(copy.roomsToCleanOn("2026-07-17")).toEqual([]);
  expect(copy.roomsToCleanOn("2026-07-18")).toEqual(["310"]);
});
