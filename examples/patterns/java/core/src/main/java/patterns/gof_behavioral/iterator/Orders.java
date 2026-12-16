package patterns.gof_behavioral.iterator;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;

/**
 * Iterator · Billetterie : parcourir TOUTES les commandes d'une API paginée, une par une,
 * sans que l'appelant voie les pages. Les pages ne sont chargées qu'au besoin.
 */
public final class Orders {
    private Orders() {}

    public record Page(List<String> items, Integer next) {}

    /** Fausse API paginée : compte les appels pour vérifier la paresse. */
    public static final class OrdersApi {
        public int calls = 0;
        private final int total;
        private final int pageSize;

        public OrdersApi(int total, int pageSize) {
            this.total = total;
            this.pageSize = pageSize;
        }

        public Page page(int index) {
            calls++;
            int start = index * pageSize;
            int end = Math.min(start + pageSize, total);
            List<String> items = IntStream.range(start, Math.max(start, end)).mapToObj(i -> "o-" + (i + 1)).toList();
            return new Page(items, end < total ? index + 1 : null);
        }
    }

    // #region iterator
    /** L'itérateur : il garde sa position (tampon + page suivante) et charge au besoin. */
    public static final class OrderIterator implements Iterator<String> {
        private final OrdersApi api;
        private final Deque<String> buffer = new ArrayDeque<>();
        private Integer nextPage = 0;

        public OrderIterator(OrdersApi api) {
            this.api = api;
        }

        @Override
        public boolean hasNext() {
            while (buffer.isEmpty() && nextPage != null) {
                Page page = api.page(nextPage); // chargé seulement quand le tampon est vide
                buffer.addAll(page.items());
                nextPage = page.next();
            }
            return !buffer.isEmpty();
        }

        @Override
        public String next() {
            if (!hasNext()) throw new NoSuchElementException();
            return buffer.poll();
        }
    }

    /** L'agrégat : Iterable donne accès au for-each, et un Stream paresseux en bonus. */
    public record AllOrders(OrdersApi api) implements Iterable<String> {
        @Override
        public Iterator<String> iterator() {
            return new OrderIterator(api); // un nouvel itérateur par parcours
        }

        public Stream<String> stream() {
            return StreamSupport.stream(spliterator(), false);
        }
    }
    // #endregion iterator
}
