package patterns.principles.separation_of_concerns;

import java.util.List;
import java.util.Optional;
import java.util.function.UnaryOperator;

/**
 * Séparation des préoccupations · Billetterie : un devis de groupe demandé depuis
 * le terminal du guichet (« rock-25 12 »). À partir de 10 billets : 10 % de remise.
 */
public final class Quotes {
    private Quotes() {}

    // #region before
    /** Lire la demande, calculer, mettre en forme, tracer : quatre préoccupations mêlées. */
    public static String quoteBefore(String input, List<String> journal) {
        var parts = input.split(" ");
        if (parts.length != 2 || !parts[1].matches("[1-9]\\d{0,5}")) {
            journal.add(input + " → demande illisible");
            return "demande illisible";
        }
        int quantity = Integer.parseInt(parts[1]);
        long cents = quantity * 4500L;
        if (quantity >= 10) cents -= cents / 10;
        var text = "%d billets %s : %d.%02d €".formatted(quantity, parts[0], cents / 100, cents % 100);
        journal.add(input + " → " + text);
        return text;
    }
    // #endregion before

    // #region after
    public record GroupRequest(String eventId, int quantity) {}

    /** Entrée : du texte à une demande valide. */
    public static Optional<GroupRequest> parseRequest(String input) {
        var parts = input.split(" ");
        return parts.length == 2 && parts[1].matches("[1-9]\\d{0,5}")
                ? Optional.of(new GroupRequest(parts[0], Integer.parseInt(parts[1])))
                : Optional.empty();
    }

    /** Métier : la règle de prix, testable sans texte ni journal. */
    public static long groupPriceCents(int quantity) {
        long cents = quantity * 4500L;
        return quantity >= 10 ? cents - cents / 10 : cents;
    }

    /** Sortie : la mise en forme. */
    static String renderQuote(GroupRequest request, long cents) {
        return "%d billets %s : %d.%02d €"
                .formatted(request.quantity(), request.eventId(), cents / 100, cents % 100);
    }

    /** L'assemblage : le seul endroit qui connaît les trois. */
    public static String quote(String input) {
        return parseRequest(input)
                .map(request -> renderQuote(request, groupPriceCents(request.quantity())))
                .orElse("demande illisible");
    }
    // #endregion after

    // #region crosscutting
    /** Le journal enveloppe n'importe quelle commande, qui n'en sait rien. */
    public static UnaryOperator<String> audited(List<String> journal, UnaryOperator<String> command) {
        return input -> {
            var output = command.apply(input);
            journal.add(input + " → " + output);
            return output;
        };
    }
    // Usage : var handle = audited(journal, Quotes::quote);
    // #endregion crosscutting
}
