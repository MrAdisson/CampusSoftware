// Généré depuis la fiche system/styles/event-driven (bloc « booking-copy.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type BookingChanged = {
  bookingId: string;
  version: number; // augmente à chaque changement, chez l'émetteur
  room: string;
  checkOut: string;
};

export class BookingCopy {
  private readonly rows = new Map<string, BookingChanged>();

  /** Renvoie false si l'événement est un doublon, ou plus ancien que la copie. */
  apply(event: BookingChanged): boolean {
    const known = this.rows.get(event.bookingId);
    if (known && known.version >= event.version) return false;
    this.rows.set(event.bookingId, event);
    return true;
  }

  roomsToCleanOn(day: string): string[] {
    return [...this.rows.values()].filter((b) => b.checkOut === day).map((b) => b.room).sort();
  }
}
