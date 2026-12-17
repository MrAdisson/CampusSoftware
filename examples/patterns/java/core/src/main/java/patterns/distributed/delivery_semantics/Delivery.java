package patterns.distributed.delivery_semantics;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.function.Consumer;

/**
 * Sémantiques de livraison · Billetterie : selon la place de l'accusé de réception, une panne
 * du consommateur perd un billet ou l'émet deux fois. Simulation sans réseau ni horloge.
 */
public final class Delivery {
    private Delivery() {}

    /**
     * @param id donné par le broker, différent à chaque envoi
     * @param orderId donné par le métier, identique si on renvoie
     */
    public record Message(int id, String orderId) {}

    // #region broker
    public static final class Broker {
        private final Queue<Message> queue = new ArrayDeque<>();
        private int sent = 0;

        public void send(String orderId) { queue.add(new Message(++sent, orderId)); }

        /** Le message reste en file tant qu'il n'est pas acquitté ({@code null} si vide). */
        public Message receive() { return queue.peek(); }

        public void ack(Message message) { queue.remove(message); }
    }
    // #endregion broker

    /** Entre les deux étapes, il ne se passe rien. Une panne est une exception. */
    public static final Runnable NOTHING = () -> {};

    // #region consumers
    /** Acquitter, puis traiter : une panne entre les deux perd le message. */
    public static void atMostOnce(Broker broker, Consumer<Message> effect, Runnable between) {
        Message message = broker.receive();
        if (message == null) return;
        broker.ack(message);
        between.run();
        effect.accept(message);
    }

    /** Traiter, puis acquitter : une panne entre les deux le fait revenir. */
    public static void atLeastOnce(Broker broker, Consumer<Message> effect, Runnable between) {
        Message message = broker.receive();
        if (message == null) return;
        effect.accept(message);
        between.run();
        broker.ack(message);
    }
    // #endregion consumers

    // #region effects
    public static final class Tickets {
        public final List<String> issued = new ArrayList<>();

        /** Ajoute à chaque appel : deux livraisons, deux billets. */
        public void issue(Message message) { issued.add("billet " + message.orderId()); }

        /** Un billet par commande : la deuxième livraison ne change rien. */
        public void issueOnce(Message message) {
            String ticket = "billet " + message.orderId();
            if (!issued.contains(ticket)) issued.add(ticket);
        }
    }
    // #endregion effects
}
