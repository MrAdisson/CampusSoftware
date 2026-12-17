// Généré depuis la fiche patterns/ddd/domain-event (bloc « Booking.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.domain_event;

import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.AbstractAggregateRoot;

public class Booking extends AbstractAggregateRoot<Booking> {
    private UUID id;
    private String roomId;
    private boolean cancelled;

    public void cancel(Instant now) {
        if (cancelled) return;
        cancelled = true;
        registerEvent(new BookingCancelled(id, roomId, now));
    }
}
