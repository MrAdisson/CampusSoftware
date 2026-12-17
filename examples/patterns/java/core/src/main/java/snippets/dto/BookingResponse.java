// Généré depuis la fiche patterns/enterprise/dto (bloc « BookingResponse.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.dto;

import java.time.LocalDate;
import java.util.UUID;
import snippets.entity.Booking;

public record BookingResponse(
        UUID id, LocalDate checkIn, LocalDate checkOut, long nights, String status) {

    public static BookingResponse from(Booking b) {
        return new BookingResponse(
                b.id(),
                b.period().checkIn(),
                b.period().checkOut(),
                b.period().nights(),
                b.status().name().toLowerCase());
    }
}
