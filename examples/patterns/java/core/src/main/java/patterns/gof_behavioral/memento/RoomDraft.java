package patterns.gof_behavioral.memento;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

// #region originator
/**
 * Memento · Billetterie : le brouillon d'une configuration de salle, avec points de restauration.
 * Le brouillon prend lui-même la photo de son état. L'historique garde les photos, sans les lire.
 */
public final class RoomDraft {
    /** Jamais modifié sur place : chaque changement crée un nouvel état. */
    private record State(Map<String, Integer> prices, Set<String> blocked) {}

    /** La photo. Hors de RoomDraft, seul son nom est lisible. */
    public static final class Snapshot {
        private final String label;
        private final State state;

        private Snapshot(String label, State state) {
            this.label = label;
            this.state = state;
        }

        public String label() { return label; }
    }

    private State state = new State(Map.of(), Set.of());

    public Map<String, Integer> prices() { return state.prices(); }

    public Set<String> blocked() { return state.blocked(); }

    public void setPrice(String zone, int cents) {
        var prices = new HashMap<>(state.prices());
        prices.put(zone, cents);
        state = new State(Map.copyOf(prices), state.blocked());
    }

    public void blockSeat(String seat) {
        var blocked = new HashSet<>(state.blocked());
        blocked.add(seat);
        state = new State(state.prices(), Set.copyOf(blocked));
    }

    /** Arrondi à l'euro supérieur : aucun calcul ne permet de retrouver les anciens prix. */
    public void raisePrices(int percent) {
        var prices = new HashMap<>(state.prices());
        prices.replaceAll((zone, cents) -> Math.ceilDiv(cents * (100 + percent), 10_000) * 100);
        state = new State(Map.copyOf(prices), state.blocked());
    }

    public Snapshot save(String label) { return new Snapshot(label, state); }

    public void restore(Snapshot snapshot) { state = snapshot.state; }
}
// #endregion originator

// #region caretaker
/** Le gardien : il sait quand sauver et quand revenir, pas ce que contient une photo. */
final class RestorePoints {
    private final Deque<RoomDraft.Snapshot> points = new ArrayDeque<>();
    private final RoomDraft draft;
    private final int limit;

    RestorePoints(RoomDraft draft, int limit) {
        this.draft = draft;
        this.limit = limit;
    }

    void save(String label) {
        points.addLast(draft.save(label));
        if (points.size() > limit) points.removeFirst(); // la plus ancienne est oubliée
    }

    Optional<String> undo() {
        var point = points.pollLast();
        if (point == null) return Optional.empty();
        draft.restore(point);
        return Optional.of(point.label());
    }

    List<String> labels() {
        return points.stream().map(RoomDraft.Snapshot::label).toList();
    }
}
// #endregion caretaker
