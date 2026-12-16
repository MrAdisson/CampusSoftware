package patterns.spring.gof_behavioral.observer;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class StockEventsConfigTest {
    @Test
    void lObservateurEstPrevenuParLeConteneur() {
        try (var ctx = new AnnotationConfigApplicationContext(StockEventsConfig.class)) {
            ctx.getBean(StockService.class).release("rock-25", 3);
            assertThat(ctx.getBean(WaitlistNotifier.class).sent).containsExactly("liste d'attente prévenue : rock-25");
        }
    }
}
