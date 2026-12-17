// Généré depuis la fiche patterns/ddd/domain-event (bloc « booking.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type BookingCancelled = {
  type: "BookingCancelled";
  bookingId: string;
  roomId: string;
  occurredAt: string;
};

export class Booking {
  private pending: BookingCancelled[] = [];
  private cancelled = false;

  constructor(readonly id: string, readonly roomId: string) {}

  cancel(now: Date): void {
    if (this.cancelled) return; // annuler deux fois ne produit pas deux événements
    this.cancelled = true;
    this.pending.push({
      type: "BookingCancelled",
      bookingId: this.id,
      roomId: this.roomId,
      occurredAt: now.toISOString(),
    });
  }

  pullEvents(): BookingCancelled[] {
    const events = this.pending;
    this.pending = [];
    return events;
  }
}
