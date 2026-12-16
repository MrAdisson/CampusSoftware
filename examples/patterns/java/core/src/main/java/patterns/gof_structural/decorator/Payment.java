package patterns.gof_structural.decorator;

import java.util.List;

/**
 * Decorator · Billetterie : ajouter journal et nouvelles tentatives à une passerelle de paiement,
 * sans toucher à la passerelle ni à l'appelant. Chaque décorateur a la MÊME interface.
 */
public final class Payment {
    private Payment() {}

    public interface PaymentGateway {
        /** Renvoie la référence de transaction, ou lève une exception. */
        String charge(String orderId, long amountCents);
    }

    /** Une erreur qui vaut la peine de réessayer (délai dépassé, 503…). */
    public static final class TransientException extends RuntimeException {
        public TransientException(String message) {
            super(message);
        }
    }

    /** Faux prestataire : échoue {@code failures} fois, puis réussit. */
    public static final class FlakyGateway implements PaymentGateway {
        private int failures;

        public FlakyGateway(int failures) {
            this.failures = failures;
        }

        @Override
        public String charge(String orderId, long amountCents) {
            if (failures-- > 0) throw new TransientException("timeout");
            return "TX-" + orderId;
        }
    }

    // #region decorator
    /** Décorateur 1 : trace chaque appel, puis délègue. */
    public record Logging(PaymentGateway inner, List<String> log) implements PaymentGateway {
        @Override
        public String charge(String orderId, long amountCents) {
            log.add("→ " + orderId + " " + amountCents);
            try {
                String reference = inner.charge(orderId, amountCents);
                log.add("← " + reference);
                return reference;
            } catch (RuntimeException e) {
                log.add("✗ " + e.getMessage());
                throw e;
            }
        }
    }

    /** Décorateur 2 : réessaie sur erreur transitoire, puis délègue. */
    public record Retrying(PaymentGateway inner, int attempts) implements PaymentGateway {
        @Override
        public String charge(String orderId, long amountCents) {
            for (int attempt = 1; ; attempt++) {
                try {
                    return inner.charge(orderId, amountCents);
                } catch (TransientException e) {
                    if (attempt >= attempts) throw e;
                }
            }
        }
    }
    // #endregion decorator

    // #region stack
    /** On empile à l'assemblage ; l'appelant ne voit qu'un PaymentGateway. */
    public static PaymentGateway buildGateway(PaymentGateway provider, List<String> log) {
        return new Logging(new Retrying(provider, 3), log); // un seul log par paiement
        // new Retrying(new Logging(provider, log), 3)      // un log par TENTATIVE
    }
    // #endregion stack
}
