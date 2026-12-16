package patterns.gof_behavioral.observer;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

/**
 * Observer · Billetterie : quand le stock d'un événement change, les abonnés sont prévenus.
 * Le stock ne connaît ni la liste d'attente ni le badge « Complet » : seulement des abonnés.
 */
public final class Stock {
    private Stock() {}

    public record StockChange(String eventId, int available) {}

    // #region subject
    /** Le sujet : il garde ses abonnés et les prévient à chaque changement. */
    public static final class EventStock {
        // Copie à l'écriture : un abonné peut se désabonner pendant l'envoi sans erreur.
        private final List<Consumer<StockChange>> listeners = new CopyOnWriteArrayList<>();
        private final String eventId;
        private int available;

        public EventStock(String eventId, int available) {
            this.eventId = eventId;
            this.available = available;
        }

        /** Renvoie de quoi se désabonner : l'oublier, c'est une fuite mémoire. */
        public Runnable subscribe(Consumer<StockChange> listener) {
            listeners.add(listener);
            return () -> listeners.remove(listener);
        }

        public void sell(int quantity) {
            if (quantity > available) throw new IllegalStateException("stock insuffisant");
            available -= quantity;
            notifyListeners();
        }

        public void release(int quantity) {
            available += quantity;
            notifyListeners();
        }

        private void notifyListeners() {
            var change = new StockChange(eventId, available);
            listeners.forEach(listener -> listener.accept(change));
        }
    }
    // #endregion subject

    // #region observers
    /** Deux observateurs indépendants, qui ne se connaissent pas entre eux. */
    public static final class SoldOutBadge implements Consumer<StockChange> {
        public boolean visible;

        @Override
        public void accept(StockChange change) {
            visible = change.available() == 0;
        }
    }

    public static final class Waitlist implements Consumer<StockChange> {
        public final List<String> sent = new ArrayList<>();
        private final List<String> emails;

        public Waitlist(List<String> emails) {
            this.emails = new ArrayList<>(emails);
        }

        @Override
        public void accept(StockChange change) {
            if (change.available() == 0 || emails.isEmpty()) return;
            emails.forEach(email -> sent.add(email + " : des places pour " + change.eventId()));
            emails.clear();
        }
    }
    // #endregion observers
}
