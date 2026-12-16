package patterns.gof_structural.flyweight;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Flyweight · Billetterie : des dizaines de milliers de places, mais trois catégories.
 * L'état commun est partagé ; l'état propre (rang, numéro) reste dans chaque place.
 */
public final class Stadium {
    private Stadium() {}

    // #region flyweight
    /** Le poids mouche : état INTRINSÈQUE, partagé, donc immuable (un record l'est). */
    public record SeatCategory(String name, long priceCents, String color) {
        /** L'état EXTRINSÈQUE (rang, numéro) est fourni par l'appelant à chaque appel. */
        public String label(String row, int seat) {
            return "%s · rang %s, place %d · %d €".formatted(name, row, seat, priceCents / 100);
        }
    }

    /** La fabrique garantit le partage : même clé → même objet. */
    public static final class CategoryFactory {
        private final Map<SeatCategory, SeatCategory> pool = new ConcurrentHashMap<>();

        public SeatCategory get(String name, long priceCents, String color) {
            var candidate = new SeatCategory(name, priceCents, color); // éphémère, sert de clé
            return pool.computeIfAbsent(candidate, key -> key);
        }

        public int size() {
            return pool.size();
        }
    }
    // #endregion flyweight

    // #region context
    /** Chaque place ne garde que son état propre et une RÉFÉRENCE vers sa catégorie. */
    public record Seat(String row, int number, SeatCategory category) {}

    public static List<Seat> build(CategoryFactory factory, int rows, int seatsPerRow) {
        List<Seat> seats = new ArrayList<>(rows * seatsPerRow);
        for (int r = 0; r < rows; r++) {
            SeatCategory category = categoryOfRow(factory, r);
            for (int n = 1; n <= seatsPerRow; n++) seats.add(new Seat("R" + (r + 1), n, category));
        }
        return seats;
    }

    private static SeatCategory categoryOfRow(CategoryFactory factory, int row) {
        if (row < 10) return factory.get("Carré or", 12000, "gold");
        if (row < 40) return factory.get("Cat. 1", 6500, "red");
        return factory.get("Cat. 2", 3500, "blue");
    }
    // #endregion context
}
