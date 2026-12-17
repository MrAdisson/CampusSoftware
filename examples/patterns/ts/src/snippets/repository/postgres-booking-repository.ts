// Généré depuis la fiche patterns/enterprise/repository (bloc « postgres-booking-repository.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { Booking, type BookingStatus } from "../entity/booking";
import { StayPeriod } from "../value-object/stay-period";
import type { BookingRepository } from "./booking-repository";

// Le strict nécessaire d'un client SQL (compatible avec Pool de `pg`)
type Db = { query<R>(sql: string, params: unknown[]): Promise<{ rows: R[] }> };
type BookingRow = { id: string; check_in: string; check_out: string; status: BookingStatus };

const SELECT = "SELECT id, check_in::text, check_out::text, status FROM bookings";
const toBooking = (r: BookingRow) =>
  Booking.restore(r.id, StayPeriod.of(r.check_in, r.check_out), r.status);

export class PostgresBookingRepository implements BookingRepository {
  constructor(private readonly db: Db) {}

  async byId(id: string): Promise<Booking | undefined> {
    const { rows } = await this.db.query<BookingRow>(`${SELECT} WHERE id = $1`, [id]);
    return rows[0] && toBooking(rows[0]);
  }

  async arrivingOn(date: string): Promise<Booking[]> {
    const { rows } = await this.db.query<BookingRow>(`${SELECT} WHERE check_in = $1`, [date]);
    return rows.map(toBooking);
  }

  async save(b: Booking): Promise<void> {
    await this.db.query(
      `INSERT INTO bookings (id, check_in, check_out, status) VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET check_in = $2, check_out = $3, status = $4`,
      [b.id, b.period.checkIn, b.period.checkOut, b.status],
    );
  }
}
