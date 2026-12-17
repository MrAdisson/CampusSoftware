// Généré depuis la fiche patterns/enterprise/repository (bloc « booking-repository.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { Booking } from "../entity/booking";

export interface BookingRepository {
  byId(id: string): Promise<Booking | undefined>;
  arrivingOn(date: string): Promise<Booking[]>;
  save(booking: Booking): Promise<void>;
}
