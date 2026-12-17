// Généré depuis la fiche patterns/ddd/specification (bloc « booking-specs.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Spec<T> = (candidate: T) => boolean;

export const and = <T>(...specs: Spec<T>[]): Spec<T> => (c) => specs.every((s) => s(c));
export const or = <T>(...specs: Spec<T>[]): Spec<T> => (c) => specs.some((s) => s(c));
export const not = <T>(spec: Spec<T>): Spec<T> => (c) => !spec(c);

export type Booking = {
  status: "confirmed" | "cancelled";
  rate: "flexible" | "non-refundable";
  checkIn: Date;
};

const HOUR_MS = 3_600_000;

export const isConfirmed: Spec<Booking> = (b) => b.status === "confirmed";
export const hasFlexibleRate: Spec<Booking> = (b) => b.rate === "flexible";
export const arrivesAfter = (limit: Date): Spec<Booking> => (b) => b.checkIn >= limit;

export const freeCancellation = (now: Date): Spec<Booking> =>
  and(isConfirmed, hasFlexibleRate, arrivesAfter(new Date(now.getTime() + 48 * HOUR_MS)));
