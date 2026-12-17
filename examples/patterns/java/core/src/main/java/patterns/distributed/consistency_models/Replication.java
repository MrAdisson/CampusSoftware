package patterns.distributed.consistency_models;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Modèles de cohérence · Billetterie : un primaire, des réplicas en retard, et une session
 * qui relit toujours ce qu'elle a écrit. Simulation sans réseau ni horloge : la réplication
 * n'avance que lorsqu'on le demande, le retard est donc reproductible.
 */
public final class Replication {
    private Replication() {}

    /** Un nœud qu'on peut lire. Sa position dit jusqu'où il a appliqué le journal. */
    public interface ReadNode {
        int position();

        Optional<String> get(String key);
    }

    private record Write(String key, String value) {}

    // #region replication
    public static final class Primary implements ReadNode {
        private final List<Write> log = new ArrayList<>();
        private final Map<String, String> data = new HashMap<>();

        /** Répond dès que l'écriture est locale, sans attendre les réplicas. */
        public int write(String key, String value) {
            log.add(new Write(key, value));
            data.put(key, value);
            return position();
        }

        public int position() { return log.size(); }

        public Optional<String> get(String key) { return Optional.ofNullable(data.get(key)); }
    }

    public static final class Replica implements ReadNode {
        private final Primary primary;
        private final Map<String, String> data = new HashMap<>();
        private int position = 0;

        public Replica(Primary primary) { this.primary = primary; }

        /** Rejoue le journal dans l'ordre. Entre deux appels, le réplica est en retard. */
        public void catchUp() {
            primary.log.stream().skip(position).forEach(w -> data.put(w.key(), w.value()));
            position = primary.position();
        }

        public int position() { return position; }

        public Optional<String> get(String key) { return Optional.ofNullable(data.get(key)); }
    }
    // #endregion replication

    // #region session
    public static final class Session {
        private final Primary primary;
        private int seen = 0; // position que tout nœud lu par cette session doit avoir atteinte

        public Session(Primary primary) { this.primary = primary; }

        public void write(String key, String value) {
            seen = primary.write(key, value); // « read your writes »
        }

        /** {@code replica} est le nœud choisi par le répartiteur de charge. */
        public Optional<String> read(String key, ReadNode replica) {
            ReadNode node = replica.position() >= seen ? replica : primary;
            seen = Math.max(seen, node.position()); // lectures monotones
            return node.get(key);
        }
    }
    // #endregion session
}
