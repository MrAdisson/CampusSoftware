package patterns.principles.coupling_cohesion;

import java.util.List;

/**
 * Couplage · Billetterie : la billetterie exporte les billets dans un fichier,
 * le tourniquet le lit et refuse les billets déjà scannés.
 */
public final class Gate {
    private Gate() {}

    private static List<List<String>> rowsOf(String file) {
        return file.strip().lines().map(line -> List.of(line.split(";"))).toList();
    }

    // #region before
    /** Le tourniquet connaît la POSITION du statut et le SENS du chiffre 2. */
    public static List<String> admittedBefore(String file) {
        return rowsOf(file).stream()
                .skip(1) // l'en-tête
                .filter(columns -> !columns.get(2).equals("2"))
                .map(columns -> columns.get(0))
                .toList();
    }
    // #endregion before

    // #region after
    public enum Status {
        VALID,
        ALREADY_SCANNED;

        static Status fromCode(String code) {
            return switch (code) {
                case "1" -> VALID;
                case "2" -> ALREADY_SCANNED;
                default -> throw new IllegalArgumentException("statut inconnu : " + code);
            };
        }
    }

    public record Ticket(String code, Status status) {}

    /** Le seul endroit qui connaît le format : colonnes trouvées par leur nom, chiffres traduits. */
    public static List<Ticket> readTickets(String file) {
        var rows = rowsOf(file);
        int codeAt = column(rows.getFirst(), "code");
        int statusAt = column(rows.getFirst(), "status");
        return rows.stream()
                .skip(1)
                .map(row -> new Ticket(row.get(codeAt), Status.fromCode(row.get(statusAt))))
                .toList();
    }

    private static int column(List<String> header, String name) {
        int index = header.indexOf(name);
        if (index < 0) throw new IllegalArgumentException("colonne absente : " + name);
        return index;
    }

    /** Le tourniquet ne dépend plus que de noms. */
    public static List<String> admitted(List<Ticket> tickets) {
        return tickets.stream()
                .filter(ticket -> ticket.status() == Status.VALID)
                .map(Ticket::code)
                .toList();
    }
    // #endregion after
}
