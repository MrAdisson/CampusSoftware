package patterns.gof_behavioral.mediator;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

/**
 * Mediator · Billetterie : l'écran de choix des places.
 * Le filtre, le plan, le compteur et le bouton ne se connaissent pas : chacun signale ce qui
 * lui arrive, et l'écran (le médiateur) décide de ce que cela change pour les autres.
 */
public final class SeatPicker {
    private SeatPicker() {}

    public enum Category { GOLD, SILVER }

    public record Seat(String id, Category category, int priceCents) {}

    // #region colleagues
    /** Tout ce qu'un composant peut signaler. Il ne sait pas ce que cela va déclencher. */
    public sealed interface ScreenEvent {
        record CategoryChosen(Category category) implements ScreenEvent {}

        record SelectionChanged() implements ScreenEvent {}

        record BookClicked() implements ScreenEvent {}
    }

    @FunctionalInterface
    public interface Mediator {
        void onEvent(ScreenEvent event);
    }

    public static final class CategoryFilter {
        private final Mediator mediator;

        public CategoryFilter(Mediator mediator) { this.mediator = mediator; }

        public void choose(Category category) {
            mediator.onEvent(new ScreenEvent.CategoryChosen(category));
        }
    }

    public static final class SeatMap {
        private final List<Seat> seats;
        private final Mediator mediator;
        private List<Seat> visible = List.of();
        private final List<Seat> selection = new ArrayList<>();

        public SeatMap(List<Seat> seats, Mediator mediator) {
            this.seats = List.copyOf(seats);
            this.mediator = mediator;
        }

        /** Action de l'utilisateur : elle est signalée. */
        public void click(String seatId) {
            visible.stream().filter(s -> s.id().equals(seatId)).findFirst().ifPresent(seat -> {
                if (!selection.remove(seat)) selection.add(seat);
                mediator.onEvent(new ScreenEvent.SelectionChanged());
            });
        }

        /** Ordre du médiateur : il n'est pas signalé, sinon les appels tourneraient en rond. */
        public void show(Category category) {
            visible = seats.stream().filter(s -> s.category() == category).toList();
            selection.clear();
        }

        public List<Seat> visible() { return visible; }

        public List<Seat> selection() { return List.copyOf(selection); }
    }

    public static final class Counter {
        private int count;
        private int totalCents;

        public void show(List<Seat> selection) {
            count = selection.size();
            totalCents = selection.stream().mapToInt(Seat::priceCents).sum();
        }

        public int count() { return count; }

        public int totalCents() { return totalCents; }
    }

    public static final class BookButton {
        private final Mediator mediator;
        private boolean enabled;

        public BookButton(Mediator mediator) { this.mediator = mediator; }

        public void click() {
            if (enabled) mediator.onEvent(new ScreenEvent.BookClicked());
        }

        public void setEnabled(boolean enabled) { this.enabled = enabled; }

        public boolean isEnabled() { return enabled; }
    }
    // #endregion colleagues

    // #region mediator
    /** Le médiateur : le seul à connaître tous les composants, et les règles qui les lient. */
    public static final class Screen implements Mediator {
        private static final int MAX_SEATS = 4;

        public final CategoryFilter filter = new CategoryFilter(this);
        public final BookButton button = new BookButton(this);
        public final Counter counter = new Counter();
        public final SeatMap map;
        private final Consumer<List<String>> onBook;

        public Screen(List<Seat> seats, Consumer<List<String>> onBook) {
            this.map = new SeatMap(seats, this);
            this.onBook = onBook;
            map.show(Category.GOLD);
        }

        @Override
        public void onEvent(ScreenEvent event) {
            switch (event) {
                case ScreenEvent.CategoryChosen(var category) -> {
                    map.show(category); // une réservation = une seule catégorie
                    refresh();
                }
                case ScreenEvent.SelectionChanged() -> refresh();
                case ScreenEvent.BookClicked() ->
                    onBook.accept(map.selection().stream().map(Seat::id).toList());
            }
        }

        private void refresh() {
            var selection = map.selection();
            counter.show(selection);
            button.setEnabled(!selection.isEmpty() && selection.size() <= MAX_SEATS);
        }
    }
    // #endregion mediator
}
