// Généré depuis la fiche patterns/enterprise/dto (bloc « booking-response.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { Booking } from "../entity/booking";

export type BookingResponse = {
  id: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  status: "confirmed" | "cancelled";
};

export const toBookingResponse = (b: Booking): BookingResponse => ({
  id: b.id,
  checkIn: b.period.checkIn,
  checkOut: b.period.checkOut,
  nights: b.period.nights(),
  status: b.status,
});
