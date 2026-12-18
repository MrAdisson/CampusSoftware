// Généré depuis la fiche patterns/idioms-java/records (bloc « DeliverySlot.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.records;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Objects;

public record DeliverySlot(LocalDate day, LocalTime start, LocalTime end) {

    public DeliverySlot { // constructeur compact : vérifie, puis Java affecte les champs
        Objects.requireNonNull(day, "day");
        Objects.requireNonNull(start, "start");
        Objects.requireNonNull(end, "end");
        if (!start.isBefore(end)) {
            throw new IllegalArgumentException("le créneau finit avant de commencer : " + start + "-" + end);
        }
    }

    public Duration length() {
        return Duration.between(start, end);
    }

    public boolean overlaps(DeliverySlot other) {
        return day.equals(other.day) && start.isBefore(other.end) && other.start.isBefore(end);
    }

    public DeliverySlot withEnd(LocalTime newEnd) { // pas de setter : on crée une copie
        return new DeliverySlot(day, start, newEnd);
    }
}
