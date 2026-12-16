package patterns.gof_structural.flyweight;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import patterns.gof_structural.flyweight.Stadium.*;

class StadiumTest {
    @Test
    void dixMillePlacesTroisCategories() {
        var factory = new CategoryFactory();
        var seats = Stadium.build(factory, 100, 100);
        assertThat(seats).hasSize(10_000);
        assertThat(factory.size()).isEqualTo(3);
        assertThat(seats.get(50).category()).isSameAs(seats.get(999).category());
    }

    @Test
    void lEtatExtrinsequeEstFourniALAppel() {
        var seat = Stadium.build(new CategoryFactory(), 100, 100).get(4500);
        assertThat(seat.category().label(seat.row(), seat.number())).isEqualTo("Cat. 2 · rang R46, place 1 · 35 €");
    }
}
