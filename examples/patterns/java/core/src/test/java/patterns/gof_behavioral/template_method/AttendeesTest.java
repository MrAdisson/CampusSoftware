package patterns.gof_behavioral.template_method;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.gof_behavioral.template_method.Attendees.importAttendees;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.template_method.Attendees.*;

class AttendeesTest {
    private static final String CSV = """
            Ada Lovelace;ada@example.com
            Alan Turing;ALAN@example.com
            Grace Hopper;grace.example.com
            Ada L.;ada@example.com""";

    private static final String ADDRESS_BOOK =
            "Ada Lovelace <ada@example.com>, Alan Turing <ALAN@example.com>, "
                    + "Grace Hopper <grace.example.com>, Ada L. <ada@example.com>";

    private static final Report EXPECTED = new Report(
            List.of(
                    new Attendee("Ada Lovelace", "ada@example.com"),
                    new Attendee("Alan Turing", "alan@example.com")),
            List.of("Grace Hopper : adresse invalide", "Ada L. : doublon"));

    @Test
    void deuxFormatsLesMemesEtapesLeMemeRapport() {
        assertThat(new CsvImport().run(CSV)).isEqualTo(EXPECTED);
        assertThat(new AddressBookImport(new ArrayList<>()).run(ADDRESS_BOOK)).isEqualTo(EXPECTED);
    }

    @Test
    void leHookRedefiniEstAppeleALaFin() {
        var toPartner = new ArrayList<String>();
        new AddressBookImport(toPartner).run(ADDRESS_BOOK);
        assertThat(toPartner).isEqualTo(EXPECTED.rejected());
    }

    @Test
    void laClasseDeBaseAppelleLaSousClasseDansUnOrdreFixe() {
        var calls = new ArrayList<String>();
        new AttendeeImport() {
            @Override
            protected List<Attendee> parse(String raw) {
                calls.add("parse");
                return List.of();
            }

            @Override
            protected void onImported(Report report) {
                calls.add("onImported");
            }
        }.run("");
        assertThat(calls).containsExactly("parse", "onImported");
    }

    @Test
    void parCompositionMemeRapportLaLectureEstUnParametre() {
        assertThat(importAttendees(CSV, Attendees::parseCsv)).isEqualTo(EXPECTED);
        assertThat(importAttendees(ADDRESS_BOOK, Attendees::parseAddressBook)).isEqualTo(EXPECTED);
    }

    @Test
    void uneLigneSansAdresseEstSignaleePasPerdue() {
        assertThat(importAttendees("Ada Lovelace", Attendees::parseCsv).rejected())
                .containsExactly("Ada Lovelace : adresse invalide");
    }

    abstract static class Eager {
        final String label;

        Eager() {
            label = describe(); // trop tôt : la sous-classe n'est pas initialisée
        }

        protected abstract String describe();
    }

    static class Csv extends Eager {
        private final List<String> columns = List.of("nom", "adresse");

        @Override
        protected String describe() {
            return "colonnes " + columns;
        }
    }

    @Test
    void uneEtapeAppeleeDansLeConstructeurVoitUnObjetAMoitieConstruit() {
        assertThat(new Csv().label).isEqualTo("colonnes null");
    }
}
