package patterns.principles.dry_kiss_yagni;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.principles.dry_kiss_yagni.Rules.*;

import java.util.List;
import org.junit.jupiter.api.Test;

class RulesTest {
    private static final List<Long> PRICES = List.of(333L, 333L, 333L);

    @Test
    void lePanierEtLaFactureNeTrouventPasLesMemesFrais() {
        assertThat(cartFees(PRICES)).isEqualTo(51);
        assertThat(invoiceFees(PRICES)).isEqualTo(50);
    }

    @Test
    void avecUneSeuleDefinitionIlsSontToujoursDAccord() {
        assertThat(Invoice.of(PRICES)).isEqualTo(new Invoice(999, 50));
        assertThat(cartTotal(PRICES)).isEqualTo(Invoice.of(PRICES).total()).isEqualTo(1049);
    }

    @Test
    void lesDeuxFonctionsRepondentCommeLAncienne() {
        for (int days = 0; days <= 20; days++)
            for (boolean cancelled : new boolean[] {true, false})
                for (boolean member : new boolean[] {true, false}) {
                    assertThat(canRefund(days, cancelled))
                            .isEqualTo(canChange(Change.REFUND, days, cancelled, member));
                    assertThat(canExchange(days, member))
                            .isEqualTo(canChange(Change.EXCHANGE, days, cancelled, member));
                }
    }
}
