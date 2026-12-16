package patterns.gof_creational.singleton;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Singleton · Billetterie : un registre de métriques (billets vendus par événement).
 * Il en faut une seule instance dans l'application.
 */
public final class Metrics {
    private Metrics() {}

    // #region enum
    /**
     * La forme recommandée par Effective Java (item 3) quand un vrai singleton est nécessaire :
     * un enum à une valeur. Unicité garantie par la JVM, y compris face à la sérialisation
     * et à la réflexion, et initialisation thread-safe.
     */
    public enum GlobalMetrics {
        INSTANCE;

        private final Map<String, Long> counts = new ConcurrentHashMap<>();

        public void increment(String name, long by) { counts.merge(name, by, Long::sum); }

        public long value(String name) { return counts.getOrDefault(name, 0L); }
    }
    // #endregion enum

    // #region injected
    /** Une classe ordinaire : l'unicité est décidée à l'assemblage, pas imposée par la classe. */
    public static final class MetricsRegistry {
        private final Map<String, Long> counts = new ConcurrentHashMap<>();

        public void increment(String name, long by) { counts.merge(name, by, Long::sum); }

        public long value(String name) { return counts.getOrDefault(name, 0L); }
    }

    public record SalesService(MetricsRegistry metrics) {
        public void sell(String eventId, int quantity) { metrics.increment("sold." + eventId, quantity); }
    }
    // #endregion injected
}
