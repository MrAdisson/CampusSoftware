package patterns.gof_behavioral.template_method;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;

/**
 * Template Method · Billetterie : importer les participants envoyés par un partenaire.
 * Les étapes et leur ordre sont fixes ; seule la lecture du fichier change.
 */
public final class Attendees {
    private Attendees() {}

    public record Attendee(String name, String email) {}

    public record Report(List<Attendee> accepted, List<String> rejected) {}

    /** L'étape fixe : écarte les adresses invalides et les doublons (casse ignorée). */
    private static Report validate(List<Attendee> rows) {
        var report = new Report(new ArrayList<>(), new ArrayList<>());
        var seen = new HashSet<String>();
        for (var row : rows) {
            var email = row.email().strip().toLowerCase(Locale.ROOT);
            if (!email.contains("@")) report.rejected().add(row.name() + " : adresse invalide");
            else if (!seen.add(email)) report.rejected().add(row.name() + " : doublon");
            else report.accepted().add(new Attendee(row.name(), email));
        }
        return report;
    }

    /** Sans séparateur, l'adresse est vide : la validation signalera la ligne. */
    private static Attendee attendee(String text, String separator) {
        var parts = text.split(separator, 2);
        return new Attendee(parts[0], parts.length > 1 ? parts[1] : "");
    }

    // #region classic
    public abstract static class AttendeeImport {
        /** LE template method. {@code final} : l'ordre des étapes ne se redéfinit pas. */
        public final Report run(String raw) {
            var rows = parse(raw);
            var report = validate(rows); // étape fixe : invalides et doublons
            onImported(report);
            return report;
        }

        /** Étape abstraite : chaque format doit la fournir. */
        protected abstract List<Attendee> parse(String raw);

        /** Hook : ne fait rien par défaut, on le redéfinit si besoin. */
        protected void onImported(Report report) {}
    }

    /** Une ligne par participant : « nom;adresse ». */
    public static final class CsvImport extends AttendeeImport {
        @Override
        protected List<Attendee> parse(String raw) { return parseCsv(raw); }
    }

    /** Une liste copiée d'une messagerie : « Nom <adresse>, Nom <adresse> ». */
    public static final class AddressBookImport extends AttendeeImport {
        private final List<String> toPartner;

        public AddressBookImport(List<String> toPartner) { this.toPartner = toPartner; }

        @Override
        protected List<Attendee> parse(String raw) { return parseAddressBook(raw); }

        @Override
        protected void onImported(Report report) {
            toPartner.addAll(report.rejected()); // le partenaire corrigera
        }
    }
    // #endregion classic

    // #region functional
    /** Le même squelette ; ce qui varie est un paramètre. */
    public static Report importAttendees(String raw, Function<String, List<Attendee>> parse) {
        return validate(parse.apply(raw));
    }

    public static List<Attendee> parseCsv(String raw) {
        return raw.lines()
                .map(line -> attendee(line, ";"))
                .toList();
    }

    public static List<Attendee> parseAddressBook(String raw) {
        return Arrays.stream(raw.split(", "))
                .map(entry -> attendee(entry.replace(">", ""), " <"))
                .toList();
    }

    // importAttendees(raw, Attendees::parseCsv)
    // #endregion functional
}
