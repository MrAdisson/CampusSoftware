package patterns.principles.solid_ocp;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Ouvert/fermé · Billetterie : vérifier une réservation avant de l'accepter.
 * Les règles changent d'un événement à l'autre, et il en arrive de nouvelles.
 */
public final class BookingRules {
    private BookingRules() {}

    public record Booking(int quantity, int buyerAge, boolean member) {}

    // #region before
    /** Chaque nouvelle règle rouvre cette méthode, pour tous les événements. */
    public static List<String> refusalsBefore(Booking booking, boolean adultsOnly) {
        var refusals = new ArrayList<String>();
        if (booking.quantity() > 6) refusals.add("6 billets au maximum");
        if (adultsOnly && booking.buyerAge() < 18) refusals.add("Réservé aux 18 ans et plus");
        return refusals;
    }
    // #endregion before

    // #region after
    /** Le point d'extension : une règle renvoie un motif de refus, ou rien. */
    @FunctionalInterface
    public interface BookingRule {
        Optional<String> refusal(Booking booking);
    }

    public record MaxTickets(int max) implements BookingRule {
        @Override
        public Optional<String> refusal(Booking booking) {
            return booking.quantity() > max
                    ? Optional.of(max + " billets au maximum")
                    : Optional.empty();
        }
    }

    public record MinAge(int age) implements BookingRule {
        @Override
        public Optional<String> refusal(Booking booking) {
            return booking.buyerAge() < age
                    ? Optional.of("Réservé aux " + age + " ans et plus")
                    : Optional.empty();
        }
    }

    /** Fermé : cette méthode ne change pas quand une règle s'ajoute. */
    public static List<String> refusals(List<BookingRule> rules, Booking booking) {
        return rules.stream().flatMap(rule -> rule.refusal(booking).stream()).toList();
    }

    /** Ajoutée plus tard, sans toucher au code au-dessus. */
    public static final BookingRule MEMBERS_ONLY = booking ->
            booking.member() ? Optional.empty() : Optional.of("Prévente réservée aux abonnés");
    // #endregion after

    // #region closed
    /** Trois états, fixés par le métier : ici, un switch est plus simple. */
    public enum TicketStatus { VALID, SCANNED, CANCELLED }

    public static String gateMessage(TicketStatus status) {
        return switch (status) { // sans default : un état oublié ne compile pas
            case VALID -> "Entrée autorisée";
            case SCANNED -> "Billet déjà utilisé";
            case CANCELLED -> "Billet annulé";
        };
    }
    // #endregion closed
}
