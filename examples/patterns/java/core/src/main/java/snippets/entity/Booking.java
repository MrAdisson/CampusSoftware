// Généré depuis la fiche patterns/ddd/entity (bloc « Booking.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.entity;

import java.util.UUID;
import snippets.value_object.StayPeriod;

public final class Booking {
    public enum Status { CONFIRMED, CANCELLED }

    private final UUID id;
    private StayPeriod period;
    private Status status;

    private Booking(UUID id, StayPeriod period, Status status) {
        this.id = id;
        this.period = period;
        this.status = status;
    }

    public static Booking create(StayPeriod period) {
        return new Booking(UUID.randomUUID(), period, Status.CONFIRMED);
    }

    public static Booking restore(UUID id, StayPeriod period, Status status) {
        return new Booking(id, period, status);
    }

    public void reschedule(StayPeriod newPeriod) {
        if (status == Status.CANCELLED) {
            throw new IllegalStateException("réservation " + id + " annulée");
        }
        this.period = newPeriod;
    }

    public void cancel() { this.status = Status.CANCELLED; }

    public UUID id() { return id; }
    public StayPeriod period() { return period; }
    public Status status() { return status; }

    @Override public boolean equals(Object o) {
        return o instanceof Booking other && id.equals(other.id);
    }

    @Override public int hashCode() { return id.hashCode(); }
}
