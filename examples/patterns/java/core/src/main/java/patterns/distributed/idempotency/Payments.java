package patterns.distributed.idempotency;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Idempotence · Billetterie : un paiement rejoué avec la même clé ne débite qu'une fois.
 * Le {@code KeyStore} en mémoire tient le rôle d'une table dont la clé est unique.
 */
public final class Payments {
    private Payments() {}

    public record PaymentRequest(String orderId, int amountCents) {}

    public record Payment(String id, int amountCents) {}

    /** Le prestataire de paiement. Lui aussi reçoit la clé, et reconnaît donc un rejeu. */
    public interface Gateway {
        Payment charge(String key, PaymentRequest request);
    }

    // #region outcome
    public sealed interface Outcome {
        record Paid(Payment payment) implements Outcome {}

        /** HTTP 409 : la première requête tourne encore. */
        record InProgress() implements Outcome {}

        /** HTTP 422 : même clé, autre contenu. */
        record Mismatch() implements Outcome {}
    }
    // #endregion outcome

    private static final class Row {
        final PaymentRequest request;
        boolean running = true;
        Payment payment;

        Row(PaymentRequest request) { this.request = request; }
    }

    // #region keys
    public static final class KeyStore {
        private final Map<String, Row> rows = new HashMap<>();

        /** Réserve la clé. Vide : elle est à nous, il faut exécuter l'opération. */
        synchronized Optional<Outcome> claim(String key, PaymentRequest request) {
            Row row = rows.get(key);
            if (row == null) {
                rows.put(key, new Row(request));
                return Optional.empty();
            }
            if (!row.request.equals(request)) return Optional.of(new Outcome.Mismatch());
            if (row.payment != null) return Optional.of(new Outcome.Paid(row.payment));
            if (row.running) return Optional.of(new Outcome.InProgress());
            row.running = true; // tentative précédente interrompue : on la reprend
            return Optional.empty();
        }

        synchronized void complete(String key, Payment payment) { rows.get(key).payment = payment; }

        synchronized void release(String key) { rows.get(key).running = false; }
    }
    // #endregion keys

    // #region charge
    public static final class PaymentApi {
        private final KeyStore keys;
        private final Gateway gateway;

        public PaymentApi(KeyStore keys, Gateway gateway) {
            this.keys = keys;
            this.gateway = gateway;
        }

        public Outcome charge(String key, PaymentRequest request) {
            Optional<Outcome> known = keys.claim(key, request); // AVANT l'effet, jamais après
            if (known.isPresent()) return known.get();
            try {
                Payment payment = gateway.charge(key, request);
                keys.complete(key, payment);
                return new Outcome.Paid(payment);
            } catch (RuntimeException e) {
                // A-t-on débité ? On ne sait pas. Reprendre est sans danger
                // seulement parce que le prestataire reçoit la même clé.
                keys.release(key);
                throw e;
            }
        }
    }
    // #endregion charge
}
