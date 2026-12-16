package patterns.spring.gof_behavioral.chain_of_responsibility;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import patterns.spring.gof_behavioral.chain_of_responsibility.RefundConfig.*;

class RefundConfigTest {
    @Test
    void laChaineSuitOrderEtNonLOrdreDEnregistrement() {
        // Enregistrés dans le mauvais ordre : seul @Order peut remettre SmallAmount en premier.
        try (var ctx = new AnnotationConfigApplicationContext(
                SupportAgent.class, SmallAmount.class, RefundDesk.class)) {
            assertThat(List.of(ctx.getBeanNamesForType(RefundHandler.class)).getFirst())
                    .containsIgnoringCase("supportAgent");
            assertThat(ctx.getBean(RefundDesk.class).decide(3_000)).isEqualTo("automatique");
        }
    }

    @Test
    void leScanTrouveTousLesMaillons() {
        try (var ctx = new AnnotationConfigApplicationContext(RefundConfig.class)) {
            var desk = ctx.getBean(RefundDesk.class);
            assertThat(desk.decide(3_000)).isEqualTo("automatique");
            assertThat(desk.decide(15_000)).isEqualTo("support");
            assertThat(desk.decide(150_000)).isEqualTo("à traiter à la main");
        }
    }
}
