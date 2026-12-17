package patterns.principles.solid_ocp;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.principles.solid_ocp.BookingRules.gateMessage;
import static patterns.principles.solid_ocp.BookingRules.refusals;
import static patterns.principles.solid_ocp.BookingRules.refusalsBefore;

import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.principles.solid_ocp.BookingRules.Booking;
import patterns.principles.solid_ocp.BookingRules.MaxTickets;
import patterns.principles.solid_ocp.BookingRules.MinAge;
import patterns.principles.solid_ocp.BookingRules.TicketStatus;

class BookingRulesTest {

    private final Booking teenager = new Booking(8, 16, false);

    @Test
    void avantEtApresDonnentLesMemesRefus() {
        var expected = List.of("6 billets au maximum", "Réservé aux 18 ans et plus");
        assertThat(refusalsBefore(teenager, true)).isEqualTo(expected);
        assertThat(refusals(List.of(new MaxTickets(6), new MinAge(18)), teenager)).isEqualTo(expected);
    }

    @Test
    void uneRegleSAjouteSansModifierRefusals() {
        assertThat(refusals(List.of(new MaxTickets(10), BookingRules.MEMBERS_ONLY), teenager))
                .containsExactly("Prévente réservée aux abonnés");
        assertThat(refusals(List.of(), teenager)).isEmpty();
    }

    @Test
    void unEnsembleFermeSeTraiteAvecUnSwitchExhaustif() {
        assertThat(gateMessage(TicketStatus.VALID)).isEqualTo("Entrée autorisée");
        assertThat(gateMessage(TicketStatus.SCANNED)).isEqualTo("Billet déjà utilisé");
        assertThat(gateMessage(TicketStatus.CANCELLED)).isEqualTo("Billet annulé");
    }
}
