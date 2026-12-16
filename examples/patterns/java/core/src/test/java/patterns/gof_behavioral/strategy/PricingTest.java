package patterns.gof_behavioral.strategy;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.strategy.Pricing.Checkout;
import patterns.gof_behavioral.strategy.Pricing.Group;
import patterns.gof_behavioral.strategy.Pricing.PricingStrategy;

class PricingTest {

    @Test
    void strategiesInterchangeables() {
        assertThat(new Checkout(Pricing.STANDARD).total(5000, 3)).isEqualTo(15000);
        assertThat(new Checkout(Pricing.EARLY_BIRD).total(5000, 3)).isEqualTo(12000);
        assertThat(new Checkout(new Group(10, 10)).total(5000, 12)).isEqualTo(54000);
    }

    @Test
    void nouveauTarifSansModifierCheckout() {
        // Tarif étudiant : une lambda suffit, Checkout ne change pas (Open/Closed).
        PricingStrategy student = (p, q) -> Math.max(0, p - 500) * q;
        assertThat(new Checkout(student).total(5000, 2)).isEqualTo(9000);
    }

    @Test
    void changerDeStrategieALExecution() {
        var checkout = new Checkout(Pricing.EARLY_BIRD);
        assertThat(checkout.total(5000, 1)).isEqualTo(4000);
        checkout.use(Pricing.STANDARD); // fin de la prévente
        assertThat(checkout.total(5000, 1)).isEqualTo(5000);
    }
}
