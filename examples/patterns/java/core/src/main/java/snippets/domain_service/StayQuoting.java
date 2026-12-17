// Généré depuis la fiche patterns/ddd/domain-service (bloc « StayQuoting.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.domain_service;

import snippets.value_object.StayPeriod;

public final class StayQuoting {
    public enum LoyaltyTier {
        STANDARD(0), SILVER(5), GOLD(10);
        final int discountPct;
        LoyaltyTier(int discountPct) { this.discountPct = discountPct; }
    }

    public interface RatePlan { long totalFor(StayPeriod stay); }

    public record Quote(long subtotalCents, long discountCents, long taxCents) {
        public long totalCents() { return subtotalCents - discountCents + taxCents; }
    }

    private StayQuoting() {}

    public static Quote quote(StayPeriod stay, RatePlan plan, LoyaltyTier tier,
                              long touristTaxCentsPerAdultNight, int adults) {
        long subtotal = plan.totalFor(stay);
        long discount = subtotal * tier.discountPct / 100;
        long tax = touristTaxCentsPerAdultNight * adults * stay.nights();
        return new Quote(subtotal, discount, tax);
    }
}
