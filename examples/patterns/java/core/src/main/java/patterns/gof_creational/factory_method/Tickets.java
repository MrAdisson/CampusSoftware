package patterns.gof_creational.factory_method;

import java.util.List;
import java.util.function.Function;

/**
 * Factory Method · Billetterie : émettre des billets dans le bon format (PDF, wallet…).
 * L'algorithme d'émission est commun ; seule la création du billet varie.
 */
public final class Tickets {
    private Tickets() {}

    public record Seat(String eventId, String row, int number, String holder) {}

    // #region factory-method
    /** Le produit : tout ce que l'émetteur sait d'un billet. */
    public interface Ticket {
        String format();

        String render();
    }

    /** Le créateur : il contient la logique d'émission, mais ne sait pas quel billet créer. */
    public abstract static class TicketIssuer {
        /** LA factory method : chaque sous-classe décide de la classe à instancier. */
        protected abstract Ticket createTicket(Seat seat);

        public final List<Ticket> issue(List<Seat> seats) {
            if (seats.isEmpty()) throw new IllegalArgumentException("Aucune place à émettre");
            String eventId = seats.getFirst().eventId();
            if (seats.stream().anyMatch(s -> !s.eventId().equals(eventId)))
                throw new IllegalArgumentException("Une émission concerne un seul événement");
            return seats.stream().map(this::createTicket).toList();
        }
    }

    public static final class PdfIssuer extends TicketIssuer {
        @Override
        protected Ticket createTicket(Seat seat) { return new PdfTicket(seat); }
    }

    public static final class WalletIssuer extends TicketIssuer {
        @Override
        protected Ticket createTicket(Seat seat) { return new WalletPass(seat); }
    }
    // #endregion factory-method

    // Les produits concrets : de simples records qui implémentent Ticket.
    public record PdfTicket(Seat seat) implements Ticket {
        public String format() { return "pdf"; }

        public String render() {
            return "PDF · %s · rang %s, place %d · %s"
                    .formatted(seat.eventId(), seat.row(), seat.number(), seat.holder());
        }
    }

    public record WalletPass(Seat seat) implements Ticket {
        public String format() { return "wallet"; }

        public String render() {
            return "{\"event\":\"%s\",\"seat\":\"%s%d\"}".formatted(seat.eventId(), seat.row(), seat.number());
        }
    }


    // #region functional
    /** Sans héritage : la factory est une Function, et une référence de constructeur en est une. */
    public record Issuer(Function<Seat, ? extends Ticket> createTicket) {
        public List<Ticket> issue(List<Seat> seats) {
            if (seats.isEmpty()) throw new IllegalArgumentException("Aucune place à émettre");
            return seats.stream().<Ticket>map(createTicket).toList();
        }
    }

    // Usage : new Issuer(PdfTicket::new) ou new Issuer(WalletPass::new)
    // #endregion functional
}
