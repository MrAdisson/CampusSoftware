package patterns.gof_structural.facade;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_structural.facade.Checkout.*;

class CheckoutTest {
    private final Inventory inventory = new Inventory(10, 4500);
    private final Mailer mailer = new Mailer();

    private Checkout checkout(long limitCents) {
        return new Checkout(inventory, new Payments(limitCents), new Tickets(), mailer);
    }

    @Test
    void uneSeuleOperationPourToutLeParcours() {
        assertThat(checkout(50_000).buy("rock-25", 2, "ana@example.com"))
                .isEqualTo(new Purchase.Done(List.of("rock-25-1", "rock-25-2")));
        assertThat(inventory.available()).isEqualTo(8);
        assertThat(mailer.sent).hasSize(1);
    }

    @Test
    void refuseQuandCEstComplet() {
        assertThat(checkout(50_000).buy("rock-25", 11, "ana@example.com")).isEqualTo(new Purchase.Failed("complet"));
    }

    @Test
    void remetLesPlacesEnStockSiLePaiementEstRefuse() {
        assertThat(checkout(5000).buy("rock-25", 3, "ana@example.com"))
                .isEqualTo(new Purchase.Failed("paiement refusé"));
        assertThat(inventory.available()).isEqualTo(10);
        assertThat(mailer.sent).isEmpty();
    }
}
