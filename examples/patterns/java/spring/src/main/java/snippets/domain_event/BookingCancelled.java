// Généré depuis la fiche patterns/ddd/domain-event (bloc « BookingCancelled.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.domain_event;

import java.time.Instant;
import java.util.UUID;

public record BookingCancelled(UUID bookingId, String roomId, Instant occurredAt) {}
