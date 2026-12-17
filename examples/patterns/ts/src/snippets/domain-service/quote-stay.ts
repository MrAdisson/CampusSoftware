// Généré depuis la fiche patterns/ddd/domain-service (bloc « quote-stay.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { StayPeriod } from "../value-object/stay-period";

export type LoyaltyTier = "standard" | "silver" | "gold";
export type Quote = { subtotalCents: number; discountCents: number; taxCents: number; totalCents: number };

export interface RatePlan {
  totalFor(stay: StayPeriod): number; // en centimes
}

const LOYALTY_DISCOUNT_PCT: Record<LoyaltyTier, number> = { standard: 0, silver: 5, gold: 10 };

export function quoteStay(
  stay: StayPeriod,
  plan: RatePlan,
  tier: LoyaltyTier,
  touristTaxCentsPerAdultNight: number,
  adults: number,
): Quote {
  const subtotalCents = plan.totalFor(stay);
  const discountCents = Math.floor((subtotalCents * LOYALTY_DISCOUNT_PCT[tier]) / 100);
  const taxCents = touristTaxCentsPerAdultNight * adults * stay.nights();
  return { subtotalCents, discountCents, taxCents, totalCents: subtotalCents - discountCents + taxCents };
}
