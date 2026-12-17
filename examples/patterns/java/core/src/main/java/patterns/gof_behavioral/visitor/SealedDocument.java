package patterns.gof_behavioral.visitor;

import static patterns.gof_behavioral.visitor.Document.words;

/** La forme moderne : une interface scellée et un switch par motifs (Java 21 et plus). */
public final class SealedDocument {
    private SealedDocument() {}

    // #region modern
    /** `sealed` : le compilateur connaît la liste complète des types. Pas de `accept`. */
    public sealed interface Node {}

    public record Heading(int level, String text) implements Node {}

    public record Paragraph(String text) implements Node {}

    public record Image(String src, String alt) implements Node {}

    /** Une opération = une fonction. Pas de `default` : un type oublié ne compile pas. */
    public static String toHtml(Node node) {
        return switch (node) {
            case Heading h -> "<h%d>%s</h%d>".formatted(h.level(), h.text(), h.level());
            case Paragraph p -> "<p>" + p.text() + "</p>";
            case Image i -> "<img src=\"%s\" alt=\"%s\">".formatted(i.src(), i.alt());
        };
    }

    public static int wordCount(Node node) {
        return switch (node) {
            case Heading h -> words(h.text());
            case Paragraph p -> words(p.text());
            case Image i -> 0;
        };
    }
    // #endregion modern
}
