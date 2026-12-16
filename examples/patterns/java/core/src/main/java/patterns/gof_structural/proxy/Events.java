package patterns.gof_structural.proxy;

import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Proxy · Billetterie : un objet qui a la MÊME interface que le vrai, et qui contrôle l'accès à lui.
 * Variantes du GoF : protection (droits), virtuel (création différée) ; plus le proxy dynamique du JDK.
 */
public final class Events {
    private Events() {}

    // ── Proxy de protection ───────────────────────────────────────────
    public interface EventAdmin {
        String cancel(String eventId);
    }

    public static final class RealEventAdmin implements EventAdmin {
        public final List<String> cancelled = new ArrayList<>();

        @Override
        public String cancel(String eventId) {
            cancelled.add(eventId);
            return eventId + " annulé";
        }
    }

    public enum Role { ORGANIZER, STAFF }

    public record User(String name, Role role) {}

    // #region protection
    /** Même interface ; vérifie le droit, puis transmet (ou refuse). */
    public record GuardedEventAdmin(EventAdmin real, User user) implements EventAdmin {
        @Override
        public String cancel(String eventId) {
            if (user.role() != Role.ORGANIZER) throw new SecurityException(user.name() + " : accès refusé");
            return real.cancel(eventId);
        }
    }
    // #endregion protection

    // ── Proxy virtuel ─────────────────────────────────────────────────
    public interface SeatMap {
        int free(String section);
    }

    /** Le vrai objet : coûteux à construire (gros fichier, appel réseau…). */
    public static final class LoadedSeatMap implements SeatMap {
        public static int loads = 0;
        private final Map<String, Integer> data;

        public LoadedSeatMap(String venueId) {
            loads++;
            data = Map.of("fosse", venueId.length() * 100, "balcon", 80);
        }

        @Override
        public int free(String section) {
            return data.getOrDefault(section, 0);
        }
    }

    // #region virtual
    /** Même interface ; ne crée le vrai plan qu'au premier appel, puis le réutilise. */
    public static final class LazySeatMap implements SeatMap {
        private final String venueId;
        private SeatMap real; // pas thread-safe : voir les pièges de la fiche

        public LazySeatMap(String venueId) {
            this.venueId = venueId;
        }

        @Override
        public int free(String section) {
            if (real == null) real = new LoadedSeatMap(venueId);
            return real.free(section);
        }
    }
    // #endregion virtual

    // #region dynamic
    /** Proxy dynamique du JDK : créé à l'exécution pour N'IMPORTE QUELLE interface. */
    @SuppressWarnings("unchecked")
    public static <T> T logging(Class<T> type, T target, List<String> log) {
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, (proxy, method, args) -> {
            log.add(method.getName());
            return method.invoke(target, args);
        });
    }
    // #endregion dynamic
}
