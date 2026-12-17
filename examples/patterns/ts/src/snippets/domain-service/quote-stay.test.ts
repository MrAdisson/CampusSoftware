import { expect, test } from "vitest";
import { StayPeriod } from "../value-object/stay-period";
import { quoteStay, type RatePlan } from "./quote-stay";

test("devis : tarif, remise de fidélité, taxe de séjour", () => {
  const stay = StayPeriod.of("2026-07-14", "2026-07-17");
  const plan: RatePlan = { totalFor: (s) => s.nights() * 12_000 };
  expect(quoteStay(stay, plan, "gold", 250, 2)).toEqual({
    subtotalCents: 36_000, discountCents: 3_600, taxCents: 1_500, totalCents: 33_900,
  });
  expect(quoteStay(stay, plan, "standard", 250, 1).totalCents).toBe(36_750);
});
