package patterns.gof_creational.singleton;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.gof_creational.singleton.Metrics.*;

class MetricsTest {
    @Test
    void lEnumEstUnique() {
        assertThat(GlobalMetrics.valueOf("INSTANCE")).isSameAs(GlobalMetrics.INSTANCE);
    }

    @Test
    void avecInjectionChaqueTestASonInstance() {
        var metrics = new MetricsRegistry();
        new SalesService(metrics).sell("jazz", 2);
        assertThat(metrics.value("sold.jazz")).isEqualTo(2);
    }

    @Test
    void lInstancePartageeAccumule() {
        var metrics = new MetricsRegistry();
        new SalesService(metrics).sell("rock", 1);
        new SalesService(metrics).sell("rock", 4);
        assertThat(metrics.value("sold.rock")).isEqualTo(5);
    }
}
