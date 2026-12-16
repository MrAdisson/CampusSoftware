package patterns.gof_structural.adapter;

import java.util.Map;

/**
 * Adapter · Billetterie : brancher un SDK de paiement existant derrière NOTRE interface.
 * Le SDK (fictif) parle en euros sous forme de texte et renvoie des codes maison.
 */
public final class Payment {
    private Payment() {}

    /** L'interface cible, dans les termes de l'application. */
    public sealed interface ChargeResult {
        record Paid(String reference) implements ChargeResult {}

        record Declined(String reason) implements ChargeResult {}
    }

    public interface PaymentGateway {
        ChargeResult charge(String orderId, long amountCents);
    }

    /** Le SDK existant : on ne le modifie pas. */
    public static final class LegacyPayClient {
        public record Response(int code, String txn) {}

        public Response makePayment(String amountEuros, String ref) {
            return Double.parseDouble(amountEuros) > 1000 ? new Response(51, null) : new Response(0, "TX-" + ref);
        }
    }

    // #region adapter
    /** L'adaptateur : il implémente l'interface cible et traduit vers le SDK. */
    public record LegacyPayAdapter(LegacyPayClient client) implements PaymentGateway {
        private static final Map<Integer, String> DECLINE_REASONS = Map.of(51, "plafond dépassé", 54, "carte expirée");

        @Override
        public ChargeResult charge(String orderId, long amountCents) {
            String euros = "%d.%02d".formatted(amountCents / 100, amountCents % 100); // 9000 → "90.00"
            var response = client.makePayment(euros, orderId);
            return response.code() == 0
                    ? new ChargeResult.Paid(response.txn())
                    : new ChargeResult.Declined(DECLINE_REASONS.getOrDefault(response.code(), "code " + response.code()));
        }
    }
    // #endregion adapter
}
