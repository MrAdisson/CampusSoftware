package patterns.spring.gof_structural.proxy;

import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// #region spring
/**
 * Spring n'injecte pas ce bean, mais un PROXY qui l'enveloppe (sous-classe générée).
 * C'est le proxy qui lit @Cacheable, @Transactional, @Async… et agit avant de déléguer.
 */
class EventCatalog {
    private final AtomicInteger remoteCalls = new AtomicInteger();

    public int remoteCalls() { // une méthode, pas un champ : seules les méthodes traversent le proxy
        return remoteCalls.get();
    }

    @Cacheable("events")
    public String find(String eventId) {
        remoteCalls.incrementAndGet(); // appel lent au service distant
        return "Événement " + eventId;
    }

    public String findTwice(String eventId) {
        find(eventId); // appel sur `this` : il ne passe PAS par le proxy,
        return find(eventId); // donc pas de cache ici
    }
}

@Configuration
@EnableCaching
class CatalogConfig {
    @Bean
    EventCatalog eventCatalog() {
        return new EventCatalog();
    }

    @Bean
    CacheManager cacheManager() {
        return new ConcurrentMapCacheManager("events");
    }
}
// #endregion spring
