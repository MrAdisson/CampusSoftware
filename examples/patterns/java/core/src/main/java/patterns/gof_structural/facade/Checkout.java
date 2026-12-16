package patterns.gof_structural.facade;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;

/**
 * Facade · Billetterie : acheter des billets touche quatre sous-systèmes
 * (stock, paiement, émission, e-mail). La façade offre UNE opération simple : buy().
 */
public final class Checkout {

    // Les sous-systèmes, chacun avec sa propre interface (simplifiés ici).
    public static final class Inventory {
        private int seatsLeft;
        private final long unitPriceCents;

        public Inventory(int seatsLeft, long unitPriceCents) {
            this.seatsLeft = seatsLeft;
            this.unitPriceCents = unitPriceCents;
        }

        public boolean hold(int quantity) {
            if (quantity > seatsLeft) return false;
            seatsLeft -= quantity;
            return true;
        }

        public void release(int quantity) {
            seatsLeft += quantity;
        }

        public int available() {
            return seatsLeft;
        }

        public long unitPriceCents() {
            return unitPriceCents;
        }
    }

    public record Payments(long limitCents) {
        /** Une référence, ou vide si refusé. */
        public Optional<String> charge(long amountCents) {
            return amountCents <= limitCents ? Optional.of("TX-" + amountCents) : Optional.empty();
        }
    }

    public static final class Tickets {
        private int next = 1;

        public List<String> issue(String eventId, int quantity) {
            return IntStream.range(0, quantity).mapToObj(i -> eventId + "-" + next++).toList();
        }
    }

    public static final class Mailer {
        public final List<String> sent = new ArrayList<>();

        public void send(String to, String body) {
            sent.add(to + " : " + body);
        }
    }

    // #region facade
    public sealed interface Purchase {
        record Done(List<String> tickets) implements Purchase {}

        record Failed(String reason) implements Purchase {}
    }

    private final Inventory inventory;
    private final Payments payments;
    private final Tickets tickets;
    private final Mailer mailer;

    public Checkout(Inventory inventory, Payments payments, Tickets tickets, Mailer mailer) {
        this.inventory = inventory;
        this.payments = payments;
        this.tickets = tickets;
        this.mailer = mailer;
    }

    /** Une opération : l'ordre des étapes et la remise en stock en cas d'échec. */
    public Purchase buy(String eventId, int quantity, String email) {
        if (!inventory.hold(quantity)) return new Purchase.Failed("complet");

        var payment = payments.charge(quantity * inventory.unitPriceCents());
        if (payment.isEmpty()) {
            inventory.release(quantity); // ne pas garder des places non payées
            return new Purchase.Failed("paiement refusé");
        }

        var codes = tickets.issue(eventId, quantity);
        mailer.send(email, "Vos billets : " + String.join(", ", codes));
        return new Purchase.Done(codes);
    }
    // #endregion facade
}
