package patterns.principles.solid_isp;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.principles.solid_isp.TicketOffices.exchange;
import static patterns.principles.solid_isp.TicketOffices.openGate;
import static patterns.principles.solid_isp.TicketOffices.openGateBefore;

import java.util.Set;
import org.junit.jupiter.api.Test;
import patterns.principles.solid_isp.TicketOffices.BoxOffice;
import patterns.principles.solid_isp.TicketOffices.TicketOffice;

class TicketOfficesTest {

    @Test
    void avantIlFautSimulerAussiLaVente() {
        var fake = new TicketOffice() {
            @Override
            public String sell(String event) {
                throw new UnsupportedOperationException("inutile ici");
            }

            @Override
            public void refund(String code) {
                throw new UnsupportedOperationException("inutile ici");
            }

            @Override
            public boolean scan(String code) {
                return true;
            }
        };
        assertThat(openGateBefore(fake, "rock-1")).isEqualTo("ouvert");
    }

    @Test
    void apresUneMethodeSuffit() {
        assertThat(openGate(code -> true, "rock-1")).isEqualTo("ouvert");
        // Une classe qui ne connaît pas l'interface convient aussi, par référence de méthode.
        assertThat(openGate(Set.of("rock-1")::contains, "rock-1")).isEqualTo("ouvert");
    }

    @Test
    void laMemeBilletterieSertLePortiqueEtLeGuichet() {
        var office = new BoxOffice();
        String rock = office.sell("rock");
        String jazz = exchange(office, rock, "jazz");
        assertThat(jazz).isEqualTo("jazz-2");
        assertThat(openGate(office, rock)).isEqualTo("fermé"); // échangé
        assertThat(openGate(office, jazz)).isEqualTo("ouvert");
        assertThat(openGate(office, jazz)).isEqualTo("fermé"); // déjà utilisé
    }
}
