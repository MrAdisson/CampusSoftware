package patterns.spring.gof_behavioral.observer;

import java.util.ArrayList;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

// #region spring
/** L'événement : un simple record, publié par le sujet. */
record TicketsReleased(String eventId, int available) {}

/** Le sujet ne garde aucune liste : il publie, le conteneur distribue. */
@Service
class StockService {
    private final ApplicationEventPublisher events;

    StockService(ApplicationEventPublisher events) {
        this.events = events;
    }

    void release(String eventId, int available) {
        events.publishEvent(new TicketsReleased(eventId, available));
    }
}

/** Un observateur : n'importe quel bean avec une méthode @EventListener. */
@Component
class WaitlistNotifier {
    final List<String> sent = new ArrayList<>();

    @EventListener
    void on(TicketsReleased event) {
        sent.add("liste d'attente prévenue : " + event.eventId());
    }
}

@Configuration
@ComponentScan
class StockEventsConfig {}
// #endregion spring
