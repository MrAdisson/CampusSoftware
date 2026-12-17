package snippets;

import static org.assertj.core.api.Assertions.assertThat;
import static snippets.specification.BookingSpecs.confirmed;
import static snippets.specification.BookingSpecs.freeCancellation;

import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import snippets.specification.Booking;
import snippets.specification.Booking.Rate;
import snippets.specification.Booking.Status;

class SpecificationSnippetsTest {
    static final Instant NOW = Instant.parse("2026-07-01T12:00:00Z");

    @Test
    void annulationGratuite() {
        var ok = new Booking(Status.CONFIRMED, Rate.FLEXIBLE, Instant.parse("2026-07-03T12:00:00Z"));
        var tooLate = new Booking(Status.CONFIRMED, Rate.FLEXIBLE, Instant.parse("2026-07-03T11:59:59Z"));
        var nonRefundable = new Booking(Status.CONFIRMED, Rate.NON_REFUNDABLE, Instant.parse("2026-07-10T00:00:00Z"));
        var cancelled = new Booking(Status.CANCELLED, Rate.FLEXIBLE, Instant.parse("2026-07-10T00:00:00Z"));
        var all = List.of(ok, tooLate, nonRefundable, cancelled);
        assertThat(all.stream().filter(freeCancellation(NOW)).toList()).containsExactly(ok);
        assertThat(all.stream().filter(confirmed().negate()).toList()).containsExactly(cancelled);
    }
}
