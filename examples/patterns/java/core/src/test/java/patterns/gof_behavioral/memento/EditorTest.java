package patterns.gof_behavioral.memento;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class EditorTest {
    private static Editor editorWith(String... lines) {
        var editor = new Editor();
        for (String line : lines) editor.append(line);
        return editor;
    }

    @Test
    void revientALEtatExactDeLaPhoto() {
        var editor = editorWith("the colour", "the color");
        var points = new RestorePoints(editor, 20);
        points.save("avant « Remplacer tout »");
        editor.replaceAll("colour", "color");
        editor.bookmark(0);
        assertThat(editor.lines()).containsExactly("the color", "the color");

        assertThat(points.undo()).contains("avant « Remplacer tout »");
        assertThat(editor.lines()).containsExactly("the colour", "the color");
        assertThat(editor.bookmarks()).isEmpty();
        assertThat(points.undo()).isEmpty();
    }

    @Test
    void remplacerToutNeSInversePas() {
        var editor = editorWith("the colour", "the color");
        editor.replaceAll("colour", "color");
        editor.replaceAll("color", "colour");
        assertThat(editor.lines()).containsExactly("the colour", "the colour");
    }

    @Test
    void laPhotoNExposeQueSonNom() {
        assertThat(Arrays.stream(Editor.Snapshot.class.getDeclaredMethods())
                        .filter(m -> Modifier.isPublic(m.getModifiers()))
                        .map(m -> m.getName()))
                .containsExactly("label");
        assertThat(Editor.Snapshot.class.getConstructors()).isEmpty();
    }

    @Test
    void laPhotoPartageCeQuiNAPasChange() {
        var editor = editorWith("a", "b");
        var lines = editor.lines();
        var bookmarks = editor.bookmarks();
        editor.save("v1");
        assertThat(editor.lines()).isSameAs(lines); // prendre la photo ne copie rien
        editor.replaceAll("a", "A");
        assertThat(editor.lines()).isNotSameAs(lines); // seules les lignes sont copiées
        assertThat(editor.bookmarks()).isSameAs(bookmarks);
    }

    @Test
    void lHistoriqueEstBorne() {
        var points = new RestorePoints(new Editor(), 2);
        for (String label : List.of("a", "b", "c")) points.save(label);
        assertThat(points.labels()).isEqualTo(List.of("b", "c"));
    }
}
