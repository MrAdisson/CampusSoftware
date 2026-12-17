package patterns.principles.information_hiding;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class SeatRowTest {
    // Les mêmes tests pour les deux décisions : l'appelant ne peut pas les distinguer.
    private static List<SeatRow> bothDecisions() {
        return List.of(SeatRow.of(5), new CompactSeatRow(5));
    }

    @Test
    void avantUnChampPriveNEmpechePasDeContournerLaClasse() {
        var row = new LeakyRow(5);
        row.getSold()[2] = true; // aucune règle appliquée
        assertThat(LeakyRow.isFreeFromOutside(row, 3)).isFalse();
    }

    @Test
    void vendUnePlaceUneSeuleFois() {
        assertThat(bothDecisions()).allSatisfy(row -> {
            assertThat(row.sell(3)).isTrue();
            assertThat(row.sell(3)).isFalse();
            assertThat(row.isFree(3)).isFalse();
            assertThat(row.freeCount()).isEqualTo(4);
        });
    }

    @Test
    void refuseUnePlaceQuiNExistePas() {
        assertThat(bothDecisions()).allSatisfy(row -> {
            assertThat(row.sell(0)).isFalse();
            assertThat(row.sell(6)).isFalse();
            assertThat(row.freeCount()).isEqualTo(5);
        });
    }
}
