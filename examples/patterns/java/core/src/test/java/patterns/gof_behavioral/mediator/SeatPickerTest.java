package patterns.gof_behavioral.mediator;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.mediator.SeatPicker.*;

class SeatPickerTest {
    private final List<Seat> seats = Stream.concat(
            Stream.of("A1", "A2", "A3", "A4", "A5").map(id -> new Seat(id, Category.GOLD, 6000)),
            Stream.of("B1", "B2").map(id -> new Seat(id, Category.SILVER, 3500))).toList();
    private final List<List<String>> booked = new ArrayList<>();
    private final Screen screen = new Screen(seats, booked::add);

    @Test
    void choisirUnePlaceMetAJourLeCompteurEtLeBouton() {
        assertThat(screen.button.isEnabled()).isFalse();

        screen.map.click("A1");
        screen.map.click("A2");
        assertThat(screen.counter.count()).isEqualTo(2);
        assertThat(screen.counter.totalCents()).isEqualTo(12_000);
        assertThat(screen.button.isEnabled()).isTrue();

        screen.map.click("A1"); // un second clic retire la place
        assertThat(screen.counter.totalCents()).isEqualTo(6000);
    }

    @Test
    void changerDeCategorieAgitSurLePlanLeCompteurEtLeBouton() {
        screen.map.click("A1");
        screen.filter.choose(Category.SILVER);
        assertThat(screen.map.visible()).extracting(Seat::id).containsExactly("B1", "B2");
        assertThat(screen.counter.count()).isZero();
        assertThat(screen.button.isEnabled()).isFalse();
    }

    @Test
    void auDelaDeQuatrePlacesLeBoutonSeDesactive() {
        List.of("A1", "A2", "A3", "A4").forEach(screen.map::click);
        assertThat(screen.button.isEnabled()).isTrue();
        screen.map.click("A5");
        assertThat(screen.button.isEnabled()).isFalse();
    }

    @Test
    void leBoutonReserveLaSelectionSansConnaitreLePlan() {
        screen.button.click(); // désactivé : rien ne part
        screen.map.click("A2");
        screen.button.click();
        assertThat(booked).containsExactly(List.of("A2"));
    }

    @Test
    void unComposantSeTesteSeulAvecUnFauxMediateur() {
        var events = new ArrayList<ScreenEvent>();
        new CategoryFilter(events::add).choose(Category.SILVER);
        var map = new SeatMap(seats, events::add);
        map.show(Category.GOLD); // ordre du médiateur : pas de signal en retour
        map.click("A1");
        assertThat(events).containsExactly(
                new ScreenEvent.CategoryChosen(Category.SILVER), new ScreenEvent.SelectionChanged());
    }
}
