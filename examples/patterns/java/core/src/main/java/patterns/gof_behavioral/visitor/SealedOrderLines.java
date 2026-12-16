package patterns.gof_behavioral.visitor;

import static patterns.gof_behavioral.visitor.OrderLines.FEE_PERCENT;
import static patterns.gof_behavioral.visitor.OrderLines.MERCH_PERCENT;
import static patterns.gof_behavioral.visitor.OrderLines.TICKET_PERCENT;
import static patterns.gof_behavioral.visitor.OrderLines.taxOf;

/** La forme moderne : une interface scellée et un switch par motifs (Java 21 et plus). */
public final class SealedOrderLines {
    private SealedOrderLines() {}

    // #region modern
    /** `sealed` : le compilateur connaît la liste complète des types. Pas de `accept`. */
    public sealed interface Line {}

    public record Ticket(String event, long amount) implements Line {}

    public record Merch(String product, long amount) implements Line {}

    public record Donation(long amount) implements Line {}

    public record Fee(long amount) implements Line {}

    /** Une opération = une fonction. Pas de `default` : un type oublié ne compile pas. */
    public static long tax(Line line) {
        return switch (line) {
            case Ticket t -> taxOf(t.amount(), TICKET_PERCENT);
            case Merch m -> taxOf(m.amount(), MERCH_PERCENT);
            case Donation d -> 0;
            case Fee f -> taxOf(f.amount(), FEE_PERCENT);
        };
    }

    /** Une opération de plus : le compte où ranger la ligne à l'export. */
    public static String account(Line line) {
        return switch (line) {
            case Ticket t -> "billetterie";
            case Merch m -> "boutique";
            case Donation d -> "dons";
            case Fee f -> "services";
        };
    }
    // #endregion modern
}
