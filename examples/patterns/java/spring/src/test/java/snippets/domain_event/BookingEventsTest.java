package snippets.domain_event;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.Collection;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.AbstractAggregateRoot;

class BookingEventsTest {
    @Test
    void annulerDeuxFoisNEnregistreQuUnEvenement() throws Exception {
        var booking = new Booking();
        booking.cancel(Instant.now());
        booking.cancel(Instant.now());
        // domainEvents() est protégé : c'est Spring Data qui le lit au moment du save()
        var method = AbstractAggregateRoot.class.getDeclaredMethod("domainEvents");
        method.setAccessible(true);
        assertThat((Collection<?>) method.invoke(booking)).hasSize(1);
    }
}
