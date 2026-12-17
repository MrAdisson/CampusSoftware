package patterns.principles.composition_over_inheritance;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.principles.composition_over_inheritance.Registers.*;

import java.util.List;
import org.junit.jupiter.api.Test;

class RegistersTest {
    private static final List<String> BATCH = List.of("A1", "A2", "A3");

    @Test
    void parHeritageTroisBilletsEnLotComptentPourSixScans() {
        var register = new CountingByInheritance();
        register.addAll(BATCH);
        assertThat(register).hasSize(3);
        assertThat(register.scans()).isEqualTo(6);
    }

    @Test
    void parCompositionLeCompteEstJusteQuelQueSoitLeRegistre() {
        for (TicketRegister inner : List.of(new SimpleRegister(), new BulkRegister())) {
            var register = new CountingRegister(inner);
            register.addAll(BATCH);
            register.add("A1"); // déjà scanné : un scan de plus, pas une entrée de plus
            assertThat(register.scans()).isEqualTo(4);
            assertThat(register.size()).isEqualTo(3);
        }
    }

    @Test
    void combineLesReglesSansClasseParCombinaison() {
        assertThat(priceOf(4000, List.of())).isEqualTo(4000);
        assertThat(priceOf(4000, List.of(STUDENT, SERVICE_FEE))).isEqualTo(3350);
    }

    @Test
    void lOrdreDesReglesCompte() {
        assertThat(priceOf(4000, List.of(STUDENT, EARLY_BIRD))).isEqualTo(2700);
        assertThat(priceOf(4000, List.of(EARLY_BIRD, STUDENT))).isEqualTo(2800);
    }
}
