package patterns.principles.separation_of_concerns;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.principles.separation_of_concerns.Quotes.*;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class QuotesTest {
    @Test
    void memeResultatEtMemeJournal() {
        for (var input : List.of("rock-25 2", "rock-25 12", "rock-25", "rock-25 0")) {
            var before = new ArrayList<String>();
            var after = new ArrayList<String>();
            assertThat(audited(after, Quotes::quote).apply(input)).isEqualTo(quoteBefore(input, before));
            assertThat(after).isEqualTo(before).hasSize(1);
        }
    }

    @Test
    void calculeUnDevisComplet() {
        assertThat(quote("rock-25 12")).isEqualTo("12 billets rock-25 : 486.00 €");
        assertThat(quote("rock-25")).isEqualTo("demande illisible");
    }

    @Test
    void laRegleDePrixSeTesteSeule() {
        assertThat(groupPriceCents(9)).isEqualTo(40_500);
        assertThat(groupPriceCents(10)).isEqualTo(40_500); // la remise démarre à 10
    }

    @Test
    void laLectureSeTesteSeule() {
        assertThat(parseRequest("rock-25 12")).contains(new GroupRequest("rock-25", 12));
        assertThat(parseRequest("rock-25 douze")).isEmpty();
    }
}
