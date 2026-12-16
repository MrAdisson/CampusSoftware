package patterns.spring.gof_creational.singleton;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

// #region spring
/**
 * Dans Spring, un bean est « singleton » par défaut : une seule instance PAR CONTENEUR.
 * La classe reste ordinaire (constructeur public, testable avec new) : c'est le conteneur
 * qui décide de l'unicité, et il l'injecte partout où on en a besoin.
 */
@Component
class MetricsRegistry {
    private final Map<String, Long> counts = new ConcurrentHashMap<>();

    void increment(String name, long by) { counts.merge(name, by, Long::sum); }

    long value(String name) { return counts.getOrDefault(name, 0L); }
}

@Service
class WebSales {
    private final MetricsRegistry metrics;

    WebSales(MetricsRegistry metrics) { this.metrics = metrics; } // injecté, pas cherché

    void sell(String eventId, int quantity) { metrics.increment("sold." + eventId, quantity); }
}

@Service
class BoxOfficeSales {
    private final MetricsRegistry metrics;

    BoxOfficeSales(MetricsRegistry metrics) { this.metrics = metrics; }

    void sell(String eventId, int quantity) { metrics.increment("sold." + eventId, quantity); }
}

@Configuration
@ComponentScan
class MetricsConfig {}
// #endregion spring
