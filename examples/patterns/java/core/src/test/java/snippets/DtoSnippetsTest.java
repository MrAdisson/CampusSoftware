package snippets;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import snippets.dto.BookingResponse;
import snippets.entity.Booking;
import snippets.value_object.StayPeriod;

class DtoSnippetsTest {
    @Test
    void reponseDepuisReservation() {
        var b = Booking.create(new StayPeriod(LocalDate.of(2026, 7, 14), LocalDate.of(2026, 7, 17)));
        var r = BookingResponse.from(b);
        assertThat(r.nights()).isEqualTo(3);
        assertThat(r.status()).isEqualTo("confirmed");
        assertThat(r.checkOut()).isEqualTo(LocalDate.of(2026, 7, 17));
    }
}
