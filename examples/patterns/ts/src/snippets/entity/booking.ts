// Généré depuis la fiche patterns/ddd/entity (bloc « booking.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { StayPeriod } from "../value-object/stay-period";

export type BookingStatus = "confirmed" | "cancelled";

export class Booking {
  private constructor(
    readonly id: string,
    private _period: StayPeriod,
    private _status: BookingStatus,
  ) {}

  static create(period: StayPeriod): Booking {
    return new Booking(crypto.randomUUID(), period, "confirmed");
  }

  // Pour le dépôt : recharger une réservation existante
  static restore(id: string, period: StayPeriod, status: BookingStatus): Booking {
    return new Booking(id, period, status);
  }

  get period(): StayPeriod { return this._period; }
  get status(): BookingStatus { return this._status; }

  reschedule(period: StayPeriod): void {
    if (this._status === "cancelled") throw new Error(`réservation ${this.id} annulée`);
    this._period = period;
  }

  cancel(): void {
    this._status = "cancelled";
  }

  equals(other: Booking): boolean {
    return this.id === other.id;
  }
}
