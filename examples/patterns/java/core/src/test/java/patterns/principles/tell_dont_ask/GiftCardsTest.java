package patterns.principles.tell_dont_ask;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.principles.tell_dont_ask.GiftCards.*;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class GiftCardsTest {
    private static final LocalDate JUNE_30 = LocalDate.of(2026, 6, 30);
    private static final LocalDate JULY_1 = LocalDate.of(2026, 7, 1);
    private static final LocalDate YEAR_END = LocalDate.of(2026, 12, 31);

    @Test
    void avantLaRegleRecopieeDivergeLeGuichetAccepteUneCarteExpiree() {
        var expired = new OpenCard(5000, JUNE_30);
        assertThat(payOnline(expired, 4500, JULY_1)).isZero();
        assertThat(payAtDesk(expired, 4500)).isEqualTo(4500);
    }

    @Test
    void apresLaCarteExpireeNeCouvreRien() {
        var card = new GiftCard(5000, JUNE_30);
        assertThat(card.redeem(4500, JULY_1)).isZero();
        assertThat(card.balanceCents()).isEqualTo(5000);
    }

    @Test
    void laCarteEstValableJusquAuJourDExpirationInclus() {
        assertThat(new GiftCard(5000, JUNE_30).redeem(4500, JUNE_30)).isEqualTo(4500);
    }

    @Test
    void couvreAuPlusLeSolde() {
        var card = new GiftCard(5000, YEAR_END);
        assertThat(card.redeem(4500, JULY_1)).isEqualTo(4500);
        assertThat(card.redeem(4500, JULY_1)).isEqualTo(500);
        assertThat(card.balanceCents()).isZero();
    }

    @Test
    void afficherLeSoldeNeChangeRien() {
        var card = new GiftCard(5000, YEAR_END);
        assertThat(balanceLabel(card)).isEqualTo("Solde : 50.00 €");
        assertThat(card.balanceCents()).isEqualTo(5000);
    }
}
