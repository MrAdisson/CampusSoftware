// Généré depuis la fiche patterns/enterprise/repository (bloc « in-memory-booking-repository.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { Booking } from "../entity/booking";
import type { BookingRepository } from "./booking-repository";

export class InMemoryBookingRepository implements BookingRepository {
  private readonly items = new Map<string, Booking>();

  async byId(id: string) {
    return this.items.get(id);
  }

  async arrivingOn(date: string) {
    return [...this.items.values()].filter((b) => b.period.checkIn === date);
  }

  async save(booking: Booking) {
    this.items.set(booking.id, booking);
  }
}
