package patterns.gof_creational.abstract_factory;

/**
 * Abstract Factory · Billetterie : payer via un prestataire.
 * Chaque prestataire fournit une FAMILLE d'objets qui doivent aller ensemble.
 * (Prestataires fictifs, signatures simplifiées : seul le pattern compte ici.)
 */
public final class Payment {
    private Payment() {}

    // #region abstract-factory
    /** Les produits abstraits. */
    public interface PaymentSession { String redirectUrl(); }

    public interface WebhookVerifier { boolean verify(String payload, String signature); }

    /** La fabrique abstraite : une méthode de création par produit de la famille. */
    public interface PaymentProvider {
        PaymentSession createSession(String orderId, long amount);

        WebhookVerifier createVerifier();
    }

    /** Le client : il ne connaît que les interfaces, jamais un prestataire précis. */
    public record Checkout(PaymentProvider provider) {
        public String start(String orderId, long amount) {
            return provider.createSession(orderId, amount).redirectUrl();
        }

        public boolean onWebhook(String payload, String signature) {
            return provider.createVerifier().verify(payload, signature);
        }
    }
    // #endregion abstract-factory

    // #region families
    /** Famille « carte » : ses sessions et ses signatures vont ensemble. */
    public static final class CardProvider implements PaymentProvider {
        public PaymentSession createSession(String orderId, long amount) {
            return () -> "https://pay.card.example/" + orderId + "?amount=" + amount;
        }

        public WebhookVerifier createVerifier() {
            return (payload, signature) -> signature.equals("card-v1:" + payload.length());
        }
    }

    /** Famille « virement ». */
    public static final class TransferProvider implements PaymentProvider {
        public PaymentSession createSession(String orderId, long amount) {
            return () -> "https://bank.example/transfer?ref=" + orderId + "&eur=" + amount / 100;
        }

        public WebhookVerifier createVerifier() {
            return (payload, signature) -> signature.equals("bank:" + payload.substring(0, 8));
        }
    }
    // #endregion families
}
