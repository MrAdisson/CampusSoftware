package patterns.gof_behavioral.memento;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

// #region originator
/**
 * Memento · un éditeur de texte avec points de restauration.
 * L'éditeur prend lui-même la photo de son état. L'historique garde les photos, sans les lire.
 */
public final class Editor {
    /** Jamais modifié sur place : chaque changement crée un nouvel état. */
    private record State(List<String> lines, Set<Integer> bookmarks) {}

    /** La photo. Hors d'Editor, seul son nom est lisible. */
    public static final class Snapshot {
        private final String label;
        private final State state;

        private Snapshot(String label, State state) {
            this.label = label;
            this.state = state;
        }

        public String label() { return label; }
    }

    private State state = new State(List.of(), Set.of());

    public List<String> lines() { return state.lines(); }

    public Set<Integer> bookmarks() { return state.bookmarks(); }

    public void append(String line) {
        var lines = new ArrayList<>(state.lines());
        lines.add(line);
        state = new State(List.copyOf(lines), state.bookmarks());
    }

    public void bookmark(int line) {
        var bookmarks = new HashSet<>(state.bookmarks());
        bookmarks.add(line);
        state = new State(state.lines(), Set.copyOf(bookmarks));
    }

    /** Sans inverse : après coup, on ne sait plus quels « to » existaient déjà. */
    public void replaceAll(String from, String to) {
        state = new State(state.lines().stream().map(l -> l.replace(from, to)).toList(), state.bookmarks());
    }

    public Snapshot save(String label) { return new Snapshot(label, state); }

    public void restore(Snapshot snapshot) { state = snapshot.state; }
}
// #endregion originator

// #region caretaker
/** Le gardien : il sait quand sauver et quand revenir, pas ce que contient une photo. */
final class RestorePoints {
    private final Deque<Editor.Snapshot> points = new ArrayDeque<>();
    private final Editor editor;
    private final int limit;

    RestorePoints(Editor editor, int limit) {
        this.editor = editor;
        this.limit = limit;
    }

    void save(String label) {
        points.addLast(editor.save(label));
        if (points.size() > limit) points.removeFirst(); // la plus ancienne est oubliée
    }

    Optional<String> undo() {
        var point = points.pollLast();
        if (point == null) return Optional.empty();
        editor.restore(point);
        return Optional.of(point.label());
    }

    List<String> labels() {
        return points.stream().map(Editor.Snapshot::label).toList();
    }
}
// #endregion caretaker
