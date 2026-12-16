package patterns.spring.gof_structural.proxy;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.aop.support.AopUtils;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class CatalogConfigTest {
    @Test
    void leBeanInjecteEstUnProxy() {
        try (var ctx = new AnnotationConfigApplicationContext(CatalogConfig.class)) {
            assertThat(AopUtils.isAopProxy(ctx.getBean(EventCatalog.class))).isTrue();
        }
    }

    @Test
    void lesAppelsExternesPassentParLeCache() {
        try (var ctx = new AnnotationConfigApplicationContext(CatalogConfig.class)) {
            var catalog = ctx.getBean(EventCatalog.class);
            catalog.find("rock-25");
            catalog.find("rock-25");
            assertThat(catalog.remoteCalls()).isEqualTo(1);
        }
    }

    @Test
    void lAutoInvocationContourneLeProxy() {
        try (var ctx = new AnnotationConfigApplicationContext(CatalogConfig.class)) {
            var catalog = ctx.getBean(EventCatalog.class);
            catalog.findTwice("jazz-26");
            assertThat(catalog.remoteCalls()).isEqualTo(2); // aucun cache sur les appels internes
        }
    }
}
