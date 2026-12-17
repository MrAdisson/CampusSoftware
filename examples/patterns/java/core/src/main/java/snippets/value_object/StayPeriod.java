// Généré depuis la fiche patterns/ddd/value-object (bloc « StayPeriod.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.value_object;

import java.time.LocalDate;
import static java.time.temporal.ChronoUnit.DAYS;

public record StayPeriod(LocalDate checkIn, LocalDate checkOut) {

    public StayPeriod {
        if (!checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("séjour vide : " + checkIn + " → " + checkOut);
        }
    }

    public long nights() {
        return DAYS.between(checkIn, checkOut);
    }

    public boolean overlaps(StayPeriod other) {
        return checkIn.isBefore(other.checkOut) && other.checkIn.isBefore(checkOut);
    }

    public StayPeriod extendedBy(int nights) {
        return new StayPeriod(checkIn, checkOut.plusDays(nights));
    }
}
