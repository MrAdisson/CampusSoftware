package patterns.principles.solid_srp;

import java.util.List;

/**
 * Responsabilité unique · Billetterie : deux services lisent les mêmes billets.
 * La comptabilité verse sa part à l'organisateur, l'accueil prévoit l'affluence.
 * Les montants sont en centimes.
 */
public final class EventReports {
    private EventReports() {}

    /** LATE_CANCELLED : annulé trop tard pour être remboursé. */
    public enum Status { VALID, CANCELLED, LATE_CANCELLED }

    public record Ticket(long price, Status status) {}

    // #region before
    public record EventReport(List<Ticket> tickets) {
        /** Demandé par la comptabilité : la somme due à l'organisateur. */
        public long payout() {
            return counted().stream().mapToLong(Ticket::price).sum();
        }

        /** Demandé par l'accueil : le nombre de personnes attendues. */
        public int headcount() {
            return counted().size();
        }

        // Modifié pour la comptabilité : une annulation tardive reste due.
        // L'accueil n'a rien demandé, mais son chiffre a changé aussi.
        private List<Ticket> counted() {
            return tickets.stream().filter(t -> t.status() != Status.CANCELLED).toList();
        }
    }
    // #endregion before

    // #region after
    // #region payout
    /** Ne change que si la comptabilité le demande. */
    public static final class Payout {
        public static long of(List<Ticket> tickets) {
            return tickets.stream()
                    .filter(t -> t.status() != Status.CANCELLED)
                    .mapToLong(Ticket::price)
                    .sum();
        }
    }
    // #endregion payout

    // #region headcount
    /** Ne change que si l'accueil le demande. */
    public static final class Headcount {
        public static long of(List<Ticket> tickets) {
            return tickets.stream().filter(t -> t.status() == Status.VALID).count();
        }
    }
    // #endregion headcount
    // #endregion after
}
