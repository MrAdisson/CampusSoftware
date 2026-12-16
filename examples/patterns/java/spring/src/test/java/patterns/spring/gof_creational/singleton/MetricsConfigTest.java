package patterns.spring.gof_creational.singleton;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class MetricsConfigTest {
    @Test
    void uneSeuleInstanceParConteneurInjecteePartout() {
        try (var ctx = new AnnotationConfigApplicationContext(MetricsConfig.class)) {
            ctx.getBean(WebSales.class).sell("jazz", 2);
            ctx.getBean(BoxOfficeSales.class).sell("jazz", 3);
            assertThat(ctx.getBean(MetricsRegistry.class).value("sold.jazz")).isEqualTo(5);
            assertThat(ctx.getBean(MetricsRegistry.class)).isSameAs(ctx.getBean(MetricsRegistry.class));
        }
    }

    @Test
    void unAutreConteneurAUneAutreInstance() {
        try (var a = new AnnotationConfigApplicationContext(MetricsConfig.class);
                var b = new AnnotationConfigApplicationContext(MetricsConfig.class)) {
            assertThat(a.getBean(MetricsRegistry.class)).isNotSameAs(b.getBean(MetricsRegistry.class));
        }
    }
}
