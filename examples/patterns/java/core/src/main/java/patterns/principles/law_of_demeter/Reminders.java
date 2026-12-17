package patterns.principles.law_of_demeter;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Loi de Déméter · Billetterie : envoyer le rappel d'un événement à l'acheteur.
 * Un comité d'entreprise désigne un contact, qui doit recevoir les messages à sa place.
 */
public final class Reminders {
    private Reminders() {}

    // #region before
    public record Contact(String email) {}

    /** delegate : le contact désigné, ou null. */
    public record OpenCustomer(Contact contact, OpenCustomer delegate) {}

    public record OpenOrder(String eventId, OpenCustomer customer) {}

    /** Trois objets traversés. Qui pense au contact désigné ? Chaque appelant doit y penser. */
    public static String reminderBefore(OpenOrder order) {
        return order.customer().contact().email() + " : rappel pour " + order.eventId();
    }
    // #endregion before

    // #region after
    public static final class Customer {
        private final String email;
        private final Customer delegate; // null : pas de contact désigné

        public Customer(String email, Customer delegate) {
            this.email = email;
            this.delegate = delegate;
        }

        /** Le client sait qui doit recevoir ses messages. */
        String notificationEmail() {
            return delegate == null ? email : delegate.notificationEmail();
        }
    }

    public static final class Order {
        private final String eventId;
        private final Customer customer;

        public Order(String eventId, Customer customer) {
            this.eventId = eventId;
            this.customer = customer;
        }

        String eventId() {
            return eventId;
        }

        String notificationEmail() {
            return customer.notificationEmail();
        }
    }

    /** Un seul interlocuteur : la commande reçue en paramètre. */
    public static String reminder(Order order) {
        return order.notificationEmail() + " : rappel pour " + order.eventId();
    }
    // #endregion after

    // #region allowed
    public record Ticket(String seat, boolean cancelled) {}

    /** Quatre appels enchaînés, aucune violation : chacun rend un objet neuf, créé pour nous. */
    public static String seatList(List<Ticket> tickets) {
        return tickets.stream()
                .filter(ticket -> !ticket.cancelled())
                .map(Ticket::seat)
                .collect(Collectors.joining(", "));
    }
    // #endregion allowed
}
