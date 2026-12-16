package patterns.spring.gof_behavioral.strategy;

import java.util.Map;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

/**
 * Strategy dans Spring : chaque stratégie est un bean, et Spring injecte
 * automatiquement TOUTES les implémentations dans une Map (nom du bean → bean).
 * Ajouter un tarif = ajouter une classe @Component. Rien d'autre ne change.
 */
@Configuration
@ComponentScan
public class PricingConfig {

    // #region spring
    public interface PricingStrategy {
        long total(long unitPrice, int quantity);
    }

    @Component("standard")
    static class Standard implements PricingStrategy {
        public long total(long unitPrice, int quantity) {
            return unitPrice * quantity;
        }
    }

    @Component("early-bird")
    static class EarlyBird implements PricingStrategy {
        public long total(long unitPrice, int quantity) {
            return unitPrice * quantity * 80 / 100;
        }
    }

    @Service
    public static class PricingService {
        private final Map<String, PricingStrategy> strategies; // injectée par Spring

        PricingService(Map<String, PricingStrategy> strategies) {
            this.strategies = strategies;
        }

        public long total(String tariff, long unitPrice, int quantity) {
            var strategy = strategies.get(tariff);
            if (strategy == null) throw new IllegalArgumentException("Tarif inconnu : " + tariff);
            return strategy.total(unitPrice, quantity);
        }
    }
    // #endregion spring
}
