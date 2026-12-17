// Généré depuis la fiche patterns/ddd/value-object (bloc « stay-period.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

export class StayPeriod {
  private constructor(
    readonly checkIn: string, // "2026-07-14" : une chaîne, donc immuable
    readonly checkOut: string,
  ) {}

  static of(checkIn: string, checkOut: string): StayPeriod {
    if (!ISO_DATE.test(checkIn) || !ISO_DATE.test(checkOut)) {
      throw new RangeError(`date invalide : ${checkIn}, ${checkOut}`);
    }
    if (checkOut <= checkIn) {
      throw new RangeError(`séjour vide : ${checkIn} → ${checkOut}`);
    }
    return new StayPeriod(checkIn, checkOut);
  }

  nights(): number {
    return (Date.parse(this.checkOut) - Date.parse(this.checkIn)) / DAY_MS;
  }

  overlaps(other: StayPeriod): boolean {
    return this.checkIn < other.checkOut && other.checkIn < this.checkOut;
  }

  equals(other: StayPeriod): boolean {
    return this.checkIn === other.checkIn && this.checkOut === other.checkOut;
  }
}
