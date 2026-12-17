package patterns.gof_creational.prototype;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_creational.prototype.EmailTemplate.Block;

class EmailTemplateTest {
    @Test
    void laCopieModifieePartageLesListesSansRisque() {
        var welcome = new EmailTemplate("Bienvenue", "Bienvenue chez nous",
                List.of(new Block("title", "Bonjour !")), List.of("onboarding"));
        var reminder = welcome.withName("Relance J+7").withSubject("Vous nous manquez");
        assertThat(reminder.blocks()).isSameAs(welcome.blocks()); // partagé, car immuable
        assertThat(welcome.name()).isEqualTo("Bienvenue");
        assertThatThrownBy(() -> reminder.blocks().add(new Block("text", "…")))
                .isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void laCopieDefensiveCoupeLeLienAvecLaListeDOrigine() {
        var tags = new ArrayList<>(List.of("onboarding"));
        var template = new EmailTemplate("Bienvenue", "Bonjour", List.of(), tags);
        tags.add("modifié après coup");
        assertThat(template.tags()).containsExactly("onboarding");
    }
}
