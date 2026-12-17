// Généré depuis la fiche patterns/ddd/specification (bloc « BookingSpecs.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.specification;

import java.time.Duration;
import java.time.Instant;
import java.util.function.Predicate;

public final class BookingSpecs {
    private BookingSpecs() {}

    public static Predicate<Booking> confirmed() {
        return b -> b.status() == Booking.Status.CONFIRMED;
    }

    public static Predicate<Booking> flexibleRate() {
        return b -> b.rate() == Booking.Rate.FLEXIBLE;
    }

    public static Predicate<Booking> arrivesAfter(Instant limit) {
        return b -> !b.checkIn().isBefore(limit);
    }

    public static Predicate<Booking> freeCancellation(Instant now) {
        return confirmed().and(flexibleRate()).and(arrivesAfter(now.plus(Duration.ofHours(48))));
    }
}
