package patterns.gof_structural.composite;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import patterns.gof_structural.composite.Seating.*;

class SeatingTest {
    private static Section row(String name, int size, int booked) {
        return new Section("Rang " + name)
                .add(IntStream.range(0, size)
                        .mapToObj(i -> new Seat(name + (i + 1), i < booked))
                        .toArray(Area[]::new));
    }

    @Test
    void lesOperationsSePropagentRecursivement() {
        var pit = new Section("Fosse").add(row("A", 10, 10), row("B", 10, 5));
        var balcony = new Section("Balcon").add(row("M", 8, 0), new Seat("PMR-1", false));
        Area hall = new Section("Salle").add(pit, balcony);

        assertThat(hall.capacity()).isEqualTo(29);
        assertThat(hall.available()).isEqualTo(14);
        assertThat(new Seat("X", true).available()).isZero();
    }
}
