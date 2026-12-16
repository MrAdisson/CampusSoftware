package patterns.spring.gof_behavioral.strategy;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import patterns.spring.gof_behavioral.strategy.PricingConfig.PricingService;

class PricingConfigTest {

    @Test
    void springInjecteToutesLesStrategiesDansLaMap() {
        try (var ctx = new AnnotationConfigApplicationContext(PricingConfig.class)) {
            var service = ctx.getBean(PricingService.class);
            assertThat(service.total("standard", 5000, 3)).isEqualTo(15000);
            assertThat(service.total("early-bird", 5000, 3)).isEqualTo(12000);
        }
    }
}
