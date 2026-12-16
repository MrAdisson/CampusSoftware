package patterns.gof_structural.decorator;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_structural.decorator.Payment.*;

class PaymentTest {
    @Test
    void reessaieDeFaconTransparente() {
        List<String> log = new ArrayList<>();
        PaymentGateway gateway = Payment.buildGateway(new FlakyGateway(2), log);
        assertThat(gateway.charge("o-42", 9000)).isEqualTo("TX-o-42");
        assertThat(log).containsExactly("→ o-42 9000", "← TX-o-42");
    }

    @Test
    void lOrdreDEmpilementChangeLeComportement() {
        List<String> log = new ArrayList<>();
        PaymentGateway gateway = new Retrying(new Logging(new FlakyGateway(2), log), 3);
        gateway.charge("o-42", 9000);
        assertThat(log).hasSize(6).last().isEqualTo("← TX-o-42");
    }

    @Test
    void abandonneApresLesTentativesPrevues() {
        PaymentGateway gateway = new Retrying(new FlakyGateway(5), 3);
        assertThatThrownBy(() -> gateway.charge("o-1", 100)).isInstanceOf(TransientException.class);
    }
}
