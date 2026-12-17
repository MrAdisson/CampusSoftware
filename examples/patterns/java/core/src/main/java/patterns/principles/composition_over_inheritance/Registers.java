package patterns.principles.composition_over_inheritance;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.function.LongUnaryOperator;

/**
 * Composition plutôt qu'héritage · Billetterie : compter les scans à l'entrée d'une salle.
 * Un billet scanné deux fois compte pour deux scans, mais pour une seule entrée.
 */
public final class Registers {
    private Registers() {}

    // #region contract
    public interface TicketRegister {
        void add(String code);

        void addAll(List<String> codes);

        int size();
    }
    // #endregion contract

    /** {@code addAll} passe par {@code add} : un détail interne. */
    public static class SimpleRegister implements TicketRegister {
        private final Set<String> codes = new HashSet<>();

        @Override
        public void add(String code) {
            codes.add(code);
        }

        @Override
        public void addAll(List<String> batch) {
            batch.forEach(this::add);
        }

        @Override
        public int size() {
            return codes.size();
        }
    }

    /** Même contrat, autre détail interne : {@code addAll} ne passe pas par {@code add}. */
    public static class BulkRegister implements TicketRegister {
        private final Set<String> codes = new HashSet<>();

        @Override
        public void add(String code) {
            codes.add(code);
        }

        @Override
        public void addAll(List<String> batch) {
            codes.addAll(batch);
        }

        @Override
        public int size() {
            return codes.size();
        }
    }

    // #region inheritance
    /** Fragile : le résultat dépend de la façon dont HashSet écrit {@code addAll}. */
    public static class CountingByInheritance extends HashSet<String> {
        private int scans = 0;

        @Override
        public boolean add(String code) {
            scans++;
            return super.add(code);
        }

        @Override
        public boolean addAll(Collection<? extends String> codes) {
            scans += codes.size();
            return super.addAll(codes); // rappelle this.add() : chaque billet compte deux fois
        }

        public int scans() {
            return scans;
        }
    }
    // #endregion inheritance

    // #region composition
    /** Solide : on contient un registre, quel qu'il soit, et on lui délègue le travail. */
    public static final class CountingRegister implements TicketRegister {
        private final TicketRegister inner;
        private int scans = 0;

        public CountingRegister(TicketRegister inner) {
            this.inner = inner;
        }

        @Override
        public void add(String code) {
            scans++;
            inner.add(code);
        }

        @Override
        public void addAll(List<String> codes) {
            scans += codes.size();
            inner.addAll(codes); // s'il appelle add(), c'est le sien, pas le nôtre
        }

        @Override
        public int size() {
            return inner.size();
        }

        public int scans() {
            return scans;
        }
    }
    // #endregion composition

    // #region functions
    /** Une règle de prix est une fonction : des centimes vers des centimes. */
    public static final LongUnaryOperator STUDENT = cents -> cents * 80 / 100;
    public static final LongUnaryOperator EARLY_BIRD = cents -> cents - 500;
    public static final LongUnaryOperator SERVICE_FEE = cents -> cents + 150;

    /** Les règles s'appliquent dans l'ordre de la liste. */
    public static long priceOf(long baseCents, List<LongUnaryOperator> rules) {
        return rules.stream()
                .reduce(LongUnaryOperator.identity(), LongUnaryOperator::andThen)
                .applyAsLong(baseCents);
    }
    // #endregion functions
}
