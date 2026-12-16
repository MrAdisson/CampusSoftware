package patterns.gof_behavioral.strategy;

/**
 * Strategy · Billetterie : calculer le total d'une réservation selon un tarif.
 * Les montants sont en centimes (long) pour éviter les erreurs d'arrondi.
 */
public final class Pricing {
    private Pricing() {}

    // #region strategy
    /** La stratégie. @FunctionalInterface : toute lambda compatible en est une. */
    @FunctionalInterface
    public interface PricingStrategy {
        long total(long unitPrice, int quantity);
    }

    public static final PricingStrategy STANDARD = (unitPrice, quantity) -> unitPrice * quantity;

    public static final PricingStrategy EARLY_BIRD = (unitPrice, quantity) -> unitPrice * quantity * 80 / 100;

    /** Stratégie paramétrée : un record porte ses paramètres et implémente l'interface. */
    public record Group(int minSize, int discountPercent) implements PricingStrategy {
        @Override
        public long total(long unitPrice, int quantity) {
            long gross = unitPrice * quantity;
            return quantity >= minSize ? gross * (100 - discountPercent) / 100 : gross;
        }
    }

    /** Le contexte : il ne connaît que l'interface, jamais les variantes. */
    public static final class Checkout {
        private PricingStrategy strategy;

        public Checkout(PricingStrategy strategy) {
            this.strategy = strategy;
        }

        /** La stratégie peut changer à l'exécution (ex. fin de la prévente). */
        public void use(PricingStrategy strategy) {
            this.strategy = strategy;
        }

        public long total(long unitPrice, int quantity) {
            return strategy.total(unitPrice, quantity);
        }
    }
    // #endregion strategy
}
