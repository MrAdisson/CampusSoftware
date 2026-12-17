// Généré depuis la fiche patterns/ddd/specification (bloc « Booking.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.specification;

import java.time.Instant;

public record Booking(Status status, Rate rate, Instant checkIn) {
    public enum Status { CONFIRMED, CANCELLED }

    public enum Rate { FLEXIBLE, NON_REFUNDABLE }
}
