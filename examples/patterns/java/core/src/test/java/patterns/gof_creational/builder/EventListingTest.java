package patterns.gof_creational.builder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class EventListingTest {
    private final Instant date = Instant.parse("2027-06-21T20:00:00Z");

    @Test
    void construitPasAPasUnObjetImmuable() {
        var event = EventListing.builder("Jazz à la Villette")
                .at("Grande Halle").on(date).seats(300)
                .tier("standard", 4500).tier("prévente", 3600)
                .tagged("jazz")
                .build();
        assertThat(event.tiers()).extracting(EventListing.PriceTier::name).containsExactly("standard", "prévente");
        assertThatThrownBy(() -> event.tags().add("rock")).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void refuseUnObjetInvalide() {
        assertThatThrownBy(() -> EventListing.builder("Sans tarif").at("Salle").on(date).seats(10).build())
                .hasMessageContaining("au moins un tarif");
        assertThatThrownBy(() -> EventListing.builder("Sans lieu").on(date).seats(10).tier("standard", 1000).build())
                .hasMessageContaining("obligatoires");
    }
}
