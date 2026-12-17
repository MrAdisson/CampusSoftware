import { expect, test } from "vitest";
import { Booking } from "./booking";
import { CancelBooking } from "./cancel-booking";

test("publie après l'enregistrement, et une seule fois", async () => {
  const log: string[] = [];
  const booking = new Booking("bk1", "101");
  const cancel = new CancelBooking(
    { get: async () => booking, save: async () => { log.push("save"); } },
    async (e) => { log.push(`publish ${e.type} ${e.bookingId}`); },
  );
  await cancel.run("bk1", new Date("2026-07-01T10:00:00Z"));
  await cancel.run("bk1");
  expect(log).toEqual(["save", "publish BookingCancelled bk1", "save"]);
});
