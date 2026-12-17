package patterns.principles.coupling_cohesion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static patterns.principles.coupling_cohesion.Gate.*;

import org.junit.jupiter.api.Test;

class GateTest {
    private static final String V1 = "code;zone;status\nrock-25-1;B;1\nrock-25-2;B;2\n";
    // La billetterie ajoute une colonne « gate » : le même contenu, un format qui a bougé.
    private static final String V2 = "code;gate;zone;status\nrock-25-1;nord;B;1\nrock-25-2;nord;B;2\n";

    @Test
    void lesDeuxVersionsRefusentLeBilletDejaScanne() {
        assertThat(admittedBefore(V1)).containsExactly("rock-25-1");
        assertThat(admitted(readTickets(V1))).containsExactly("rock-25-1");
    }

    @Test
    void avantUneColonneAjouteeLaisseEntrerUnBilletDejaScanne() {
        assertThat(admittedBefore(V2)).containsExactly("rock-25-1", "rock-25-2");
    }

    @Test
    void apresLaColonneAjouteeNeChangeRien() {
        assertThat(admitted(readTickets(V2))).containsExactly("rock-25-1");
    }

    @Test
    void apresLeCouplageQuiResteCasseBruyamment() {
        assertThatThrownBy(() -> readTickets("code;state\nrock-25-1;1")).hasMessage("colonne absente : status");
        assertThatThrownBy(() -> readTickets("code;status\nrock-25-1;9")).hasMessage("statut inconnu : 9");
    }
}
