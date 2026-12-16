package patterns.gof_structural.composite;

import java.util.ArrayList;
import java.util.List;

/**
 * Composite · Billetterie : un plan de salle est un arbre (salle → zones → rangs → sièges).
 * Un siège et une zone entière se traitent de la même façon.
 */
public final class Seating {
    private Seating() {}

    // #region composite
    /** Le composant : ce que feuilles et groupes savent tous faire. */
    public interface Area {
        int capacity();

        int available();
    }

    /** La feuille : un siège. */
    public record Seat(String label, boolean booked) implements Area {
        @Override
        public int capacity() {
            return 1;
        }

        @Override
        public int available() {
            return booked ? 0 : 1;
        }
    }

    /** Le composite : un groupe qui contient des Area (sièges ou autres groupes). */
    public static final class Section implements Area {
        private final String name;
        private final List<Area> children = new ArrayList<>();

        public Section(String name) {
            this.name = name;
        }

        public Section add(Area... areas) {
            children.addAll(List.of(areas));
            return this;
        }

        @Override
        public int capacity() {
            return children.stream().mapToInt(Area::capacity).sum();
        }

        @Override
        public int available() {
            return children.stream().mapToInt(Area::available).sum();
        }

        public String name() {
            return name;
        }
    }
    // #endregion composite
}
