package patterns.gof_structural.adapter;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.gof_structural.adapter.Payment.*;

class PaymentTest {
    private final PaymentGateway gateway = new LegacyPayAdapter(new LegacyPayClient());

    @Test
    void traduitCentimesEtCodes() {
        assertThat(gateway.charge("o-42", 9000)).isEqualTo(new ChargeResult.Paid("TX-o-42"));
        assertThat(gateway.charge("o-43", 150000)).isEqualTo(new ChargeResult.Declined("plafond dépassé"));
    }
}
