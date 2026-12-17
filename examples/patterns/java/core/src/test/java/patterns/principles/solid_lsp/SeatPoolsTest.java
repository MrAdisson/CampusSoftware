package patterns.principles.solid_lsp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static patterns.principles.solid_lsp.SeatPools.bookGroup;

import java.sql.Timestamp;
import java.util.Date;
import java.util.List;
import java.util.function.Supplier;
import org.junit.jupiter.api.Test;
import patterns.principles.solid_lsp.SeatPools.BrokenClubPool;
import patterns.principles.solid_lsp.SeatPools.ClubPool;
import patterns.principles.solid_lsp.SeatPools.RoomPool;
import patterns.principles.solid_lsp.SeatPools.SeatPool;

class SeatPoolsTest {

    // #region contract-test
    /** Le contrat, écrit une fois, et vérifié sur chaque implémentation. */
    private static void checkContract(Supplier<SeatPool> create) {
        for (int n = 1; n <= create.get().bookable(); n++) {
            var pool = create.get();
            int before = pool.remaining();
            pool.reserve(n); // ne doit pas lever d'exception
            assertThat(pool.remaining()).isEqualTo(before - n);
        }
    }

    @Test
    void contratTenuParRoomPool() {
        checkContract(() -> new RoomPool(10));
    }

    @Test
    void contratTenuParClubPool() {
        checkContract(() -> new ClubPool(new RoomPool(10)));
    }

    @Test
    void contratTrahiParBrokenClubPool() {
        assertThatThrownBy(() -> checkContract(() -> new BrokenClubPool(new RoomPool(10))))
                .hasMessage("4 places au maximum");
    }
    // #endregion contract-test

    @Test
    void lAppelantObtientUneReponseClaireAvecLesContingentsFideles() {
        assertThat(bookGroup(new RoomPool(10), 6)).isTrue();
        assertThat(bookGroup(new ClubPool(new RoomPool(10)), 6)).isFalse();
        assertThat(bookGroup(new ClubPool(new RoomPool(10)), 4)).isTrue();
    }

    @Test
    void lAppelantRecoitUneErreurImprevueAvecLeContingentInfidele() {
        assertThatThrownBy(() -> bookGroup(new BrokenClubPool(new RoomPool(10)), 6))
                .isInstanceOf(IllegalArgumentException.class);
    }

    // #region jdk
    @Test
    void timestampHeriteDeDateSansEnAvoirLeComportement() {
        Date date = new Date(1_000);
        Date timestamp = new Timestamp(1_000);
        assertThat(date.equals(timestamp)).isTrue();
        assertThat(timestamp.equals(date)).isFalse(); // equals n'est plus symétrique
    }

    @Test
    void unTableauDeStringEstUnObjectQuiRefuseLesAutresObjets() {
        Object[] seats = new String[1]; // accepté : les tableaux sont covariants
        assertThatThrownBy(() -> seats[0] = Integer.valueOf(42))
                .isInstanceOf(ArrayStoreException.class);
    }

    @Test
    void uneListeImmuableRefuseAdd() {
        List<String> seats = List.of("A1");
        assertThatThrownBy(() -> seats.add("A2")).isInstanceOf(UnsupportedOperationException.class);
    }
    // #endregion jdk
}
