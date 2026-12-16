package patterns.gof_behavioral.command;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Command · Billetterie : chaque action sur le panier devient un OBJET (exécuter + annuler).
 * L'historique les exécute, les garde et les annule, sans savoir ce qu'elles font.
 */
public final class CartCommands {
    private CartCommands() {}

    /** Le récepteur : l'objet métier sur lequel les commandes agissent. */
    public static final class Cart {
        public final Map<String, Integer> lines = new LinkedHashMap<>();
        public int discountPercent = 0;

        public void add(String eventId, int quantity) {
            lines.merge(eventId, quantity, Integer::sum);
        }

        public void remove(String eventId, int quantity) {
            lines.computeIfPresent(eventId, (id, q) -> q - quantity > 0 ? q - quantity : null);
        }
    }

    // #region command
    public interface Command {
        String label();

        void execute();

        void undo();
    }

    public record AddTickets(Cart cart, String eventId, int quantity) implements Command {
        public String label() { return "ajouter " + quantity + " × " + eventId; }

        public void execute() { cart.add(eventId, quantity); }

        public void undo() { cart.remove(eventId, quantity); }
    }

    public static final class ApplyPromo implements Command {
        private final Cart cart;
        private final int percent;
        private int previous; // l'état nécessaire pour annuler, gardé par la commande

        public ApplyPromo(Cart cart, int percent) {
            this.cart = cart;
            this.percent = percent;
        }

        public String label() { return "promo " + percent + " %"; }

        public void execute() {
            previous = cart.discountPercent;
            cart.discountPercent = percent;
        }

        public void undo() { cart.discountPercent = previous; }
    }
    // #endregion command

    // #region invoker
    /** L'invocateur : il exécute, garde l'historique et annule, sans connaître les commandes. */
    public static final class History {
        private final Deque<Command> done = new ArrayDeque<>();

        public void run(Command command) {
            command.execute();
            done.push(command);
        }

        public Optional<String> undo() {
            Command command = done.poll();
            if (command == null) return Optional.empty();
            command.undo();
            return Optional.of(command.label());
        }

        public List<String> labels() {
            return done.reversed().stream().map(Command::label).toList();
        }
    }
    // #endregion invoker
}
