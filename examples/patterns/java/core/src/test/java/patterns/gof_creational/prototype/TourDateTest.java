package patterns.gof_creational.prototype;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_creational.prototype.TourDate.PriceTier;

class TourDateTest {
    @Test
    void laCopieModifieeLaisseLOriginalIntact() {
        var paris = new TourDate("Paris", "2027-06-21", 1200, List.of(new PriceTier("standard", 4500)), List.of("jazz"));
        var lyon = paris.withCity("Lyon").withDate("2027-07-02").withCapacity(800);
        assertThat(paris.city()).isEqualTo("Paris");
        assertThat(lyon.capacity()).isEqualTo(800);
        assertThat(lyon.tiers()).isSameAs(paris.tiers()); // partagée, et c'est sans danger :
        assertThatThrownBy(() -> lyon.tiers().add(new PriceTier("vip", 9000)))
                .isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void lesCopiesDefensivesProtegentDeLAppelant() {
        var mutable = new ArrayList<>(List.of("jazz"));
        var paris = new TourDate("Paris", "2027-06-21", 1200, List.of(), mutable);
        mutable.add("rock");
        assertThat(paris.tags()).containsExactly("jazz");
    }
}
