// Généré depuis la fiche patterns/ddd/domain-event (bloc « cancel-booking.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { Booking, BookingCancelled } from "./booking";

export class CancelBooking {
  constructor(
    private readonly bookings: { get(id: string): Promise<Booking>; save(b: Booking): Promise<void> },
    private readonly publish: (event: BookingCancelled) => Promise<void>,
  ) {}

  async run(id: string, now = new Date()): Promise<void> {
    const booking = await this.bookings.get(id);
    booking.cancel(now);
    await this.bookings.save(booking);
    for (const event of booking.pullEvents()) await this.publish(event);
  }
}
