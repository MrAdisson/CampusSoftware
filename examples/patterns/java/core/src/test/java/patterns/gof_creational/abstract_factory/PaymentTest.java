package patterns.gof_creational.abstract_factory;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.gof_creational.abstract_factory.Payment.*;

class PaymentTest {
    private final String payload = "{\"order\":\"o-42\",\"status\":\"paid\"}";

    @Test
    void leClientFonctionneAvecToutesLesFamilles() {
        assertThat(new Checkout(new CardProvider()).start("o-42", 9000)).isEqualTo("https://pay.card.example/o-42?amount=9000");
        assertThat(new Checkout(new TransferProvider()).start("o-42", 9000)).isEqualTo("https://bank.example/transfer?ref=o-42&eur=90");
    }

    @Test
    void lesProduitsDUneFamilleVontEnsemble() {
        String signedByCard = "card-v1:" + payload.length();
        assertThat(new Checkout(new CardProvider()).onWebhook(payload, signedByCard)).isTrue();
        assertThat(new Checkout(new TransferProvider()).onWebhook(payload, signedByCard)).isFalse();
    }

    @Test
    void uneFamilleDeTestEnUneLambda() {
        PaymentProvider fake = new PaymentProvider() {
            public PaymentSession createSession(String orderId, long amount) { return () -> "/fake-payment/" + orderId; }
            public WebhookVerifier createVerifier() { return (p, s) -> true; }
        };
        assertThat(new Checkout(fake).start("o-1", 100)).isEqualTo("/fake-payment/o-1");
    }
}
