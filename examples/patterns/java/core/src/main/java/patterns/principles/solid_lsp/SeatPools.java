package patterns.principles.solid_lsp;

/**
 * Substitution de Liskov · Billetterie : des contingents de places interchangeables.
 * Le contrat ne tient pas dans les types : il est dans la Javadoc, et dans un test.
 */
public final class SeatPools {
    private SeatPools() {}

    // #region contract
    public interface SeatPool {
        /** Places restantes. */
        int remaining();

        /** Le plus grand nombre de places qu'une commande peut prendre. */
        int bookable();

        /** Si 1 ≤ n ≤ bookable() : réussit, et remaining() baisse de n. */
        void reserve(int n);
    }

    public static final class RoomPool implements SeatPool {
        private int free;

        public RoomPool(int free) {
            this.free = free;
        }

        @Override
        public int remaining() {
            return free;
        }

        @Override
        public int bookable() {
            return free;
        }

        @Override
        public void reserve(int n) {
            if (n < 1 || n > free) throw new IllegalArgumentException(n + " places impossibles");
            free -= n;
        }
    }

    /** Écrit pour n'importe quel contingent, d'après le contrat. */
    public static boolean bookGroup(SeatPool pool, int size) {
        if (size < 1 || size > pool.bookable()) return false;
        pool.reserve(size); // ne peut pas échouer, dit le contrat
        return true;
    }
    // #endregion contract

    // #region broken
    /** Compile, mais exige plus que le contrat : 4 places au plus, sans le dire. */
    public record BrokenClubPool(RoomPool room) implements SeatPool {
        @Override
        public int remaining() {
            return room.remaining();
        }

        @Override
        public int bookable() {
            return room.bookable(); // promet 10 places…
        }

        @Override
        public void reserve(int n) {
            if (n > 4) throw new IllegalArgumentException("4 places au maximum"); // … et refuse la 5e
            room.reserve(n);
        }
    }
    // #endregion broken

    // #region fixed
    /** La même limite, annoncée par le contrat : l'appelant n'a pas de surprise. */
    public record ClubPool(RoomPool room) implements SeatPool {
        @Override
        public int remaining() {
            return room.remaining();
        }

        @Override
        public int bookable() {
            return Math.min(4, room.bookable());
        }

        @Override
        public void reserve(int n) {
            if (n > bookable()) throw new IllegalArgumentException(n + " places impossibles");
            room.reserve(n);
        }
    }
    // #endregion fixed
}
