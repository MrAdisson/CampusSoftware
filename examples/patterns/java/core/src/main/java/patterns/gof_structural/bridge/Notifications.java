package patterns.gof_structural.bridge;

/**
 * Bridge · Billetterie : des types de notification × des canaux d'envoi.
 * Deux hiérarchies séparées, reliées par une référence : 2 + 2 classes au lieu de 2 × 2.
 */
public final class Notifications {
    private Notifications() {}

    // #region implementation
    /** Côté « implémentation » : ce qu'un canal sait faire, en primitives simples. */
    public interface Channel {
        int maxLength();

        String deliver(String to, String text);
    }

    public record EmailChannel() implements Channel {
        public int maxLength() { return 10_000; }

        public String deliver(String to, String text) { return "email → " + to + " : " + text; }
    }

    public record SmsChannel() implements Channel {
        public int maxLength() { return 40; }

        public String deliver(String to, String text) { return "sms → " + to + " : " + text; }
    }
    // #endregion implementation

    // #region abstraction
    /** Côté « abstraction » : ce qu'on veut dire. Elle tient le pont vers un canal. */
    public abstract static class Notification {
        protected final Channel channel;

        protected Notification(Channel channel) {
            this.channel = channel;
        }

        protected abstract String render();

        public final String send(String to) {
            String text = render();
            int max = channel.maxLength();
            String fitted = text.length() <= max ? text : text.substring(0, max - 1) + "…";
            return channel.deliver(to, fitted);
        }
    }

    public static final class OrderConfirmation extends Notification {
        private final String orderId;
        private final int tickets;

        public OrderConfirmation(Channel channel, String orderId, int tickets) {
            super(channel);
            this.orderId = orderId;
            this.tickets = tickets;
        }

        @Override
        protected String render() {
            return "Commande %s confirmée : %d billet(s). Présentez le QR code à l'entrée.".formatted(orderId, tickets);
        }
    }

    public static final class EventReminder extends Notification {
        private final String eventName;
        private final int hoursBefore;

        public EventReminder(Channel channel, String eventName, int hoursBefore) {
            super(channel);
            this.eventName = eventName;
            this.hoursBefore = hoursBefore;
        }

        @Override
        protected String render() {
            return "%s commence dans %d h.".formatted(eventName, hoursBefore);
        }
    }
    // #endregion abstraction
}
