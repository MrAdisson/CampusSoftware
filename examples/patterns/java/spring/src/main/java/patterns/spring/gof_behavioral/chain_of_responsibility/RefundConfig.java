package patterns.spring.gof_behavioral.chain_of_responsibility;

import java.util.List;
import java.util.Optional;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

/** Chain of Responsibility dans Spring : le conteneur assemble la chaîne. */
@Configuration
@ComponentScan
public class RefundConfig {

    // #region spring
    public interface RefundHandler {
        /** Le nom de celui qui décide, ou vide pour transmettre. */
        Optional<String> handle(long amountCents);
    }

    @Component
    @Order(2)
    static class SupportAgent implements RefundHandler {
        public Optional<String> handle(long amountCents) {
            return amountCents <= 20_000 ? Optional.of("support") : Optional.empty();
        }
    }

    @Component
    @Order(1) // valeur la plus basse = premier de la liste
    static class SmallAmount implements RefundHandler {
        public Optional<String> handle(long amountCents) {
            return amountCents <= 5_000 ? Optional.of("automatique") : Optional.empty();
        }
    }

    @Service
    public static class RefundDesk {
        private final List<RefundHandler> chain; // tous les maillons, triés par @Order

        RefundDesk(List<RefundHandler> chain) {
            this.chain = chain;
        }

        public String decide(long amountCents) {
            return chain.stream()
                    .flatMap(handler -> handler.handle(amountCents).stream())
                    .findFirst()
                    .orElse("à traiter à la main"); // personne n'a décidé
        }
    }
    // #endregion spring
}
