import { expect, test } from "vitest";
import { Booking } from "../entity/booking";
import { StayPeriod } from "../value-object/stay-period";
import { toBookingResponse } from "./booking-response";

test("la réponse ne contient que le contrat public", () => {
  const b = Booking.create(StayPeriod.of("2026-07-14", "2026-07-17"));
  expect(toBookingResponse(b)).toEqual({
    id: b.id, checkIn: "2026-07-14", checkOut: "2026-07-17", nights: 3, status: "confirmed",
  });
});
