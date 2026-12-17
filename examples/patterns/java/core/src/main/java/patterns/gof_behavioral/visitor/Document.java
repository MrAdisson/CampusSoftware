package patterns.gof_behavioral.visitor;

import java.util.List;

/**
 * Visitor · un document en arbre (titre, paragraphe, image). On lui ajoute des opérations
 * (HTML, comptage de mots…) sans modifier les classes des nœuds.
 */
public final class Document {
    private Document() {}

    static int words(String text) {
        return text.isBlank() ? 0 : text.strip().split("\\s+").length;
    }

    // #region elements
    /** Une méthode par type de nœud. R : ce que l'opération renvoie. */
    public interface NodeVisitor<R> {
        R visit(Heading node);

        R visit(Paragraph node);

        R visit(Image node);
    }

    public interface DocNode {
        <R> R accept(NodeVisitor<R> visitor);
    }

    public record Heading(int level, String text) implements DocNode {
        // Ici, `this` est un Heading : le compilateur choisit visit(Heading).
        public <R> R accept(NodeVisitor<R> visitor) { return visitor.visit(this); }
    }

    public record Paragraph(String text) implements DocNode {
        public <R> R accept(NodeVisitor<R> visitor) { return visitor.visit(this); }
    }

    public record Image(String src, String alt) implements DocNode {
        public <R> R accept(NodeVisitor<R> visitor) { return visitor.visit(this); }
    }
    // #endregion elements

    // #region visitors
    /** Une opération = un visiteur. Les classes de nœuds ne changent pas. */
    public static final class HtmlVisitor implements NodeVisitor<String> {
        public String visit(Heading n) { return "<h%d>%s</h%d>".formatted(n.level(), n.text(), n.level()); }

        public String visit(Paragraph n) { return "<p>" + n.text() + "</p>"; }

        public String visit(Image n) { return "<img src=\"%s\" alt=\"%s\">".formatted(n.src(), n.alt()); }
    }

    public static final class WordCountVisitor implements NodeVisitor<Integer> {
        public Integer visit(Heading n) { return words(n.text()); }

        public Integer visit(Paragraph n) { return words(n.text()); }

        public Integer visit(Image n) { return 0; } // le texte alternatif ne compte pas
    }

    /** Le parcours ne connaît ni les types de nœuds, ni l'opération. */
    public static <R> List<R> visitAll(List<DocNode> doc, NodeVisitor<R> visitor) {
        return doc.stream().map(node -> node.accept(visitor)).toList();
    }
    // #endregion visitors

    // #region overload
    /** Sans accept : la surcharge est choisie à la compilation, sur le type déclaré. */
    public static final class Labels {
        public static String of(DocNode node) { return "nœud"; }

        public static String of(Heading node) { return "titre"; }
    }

    public static String labelWithoutAccept() {
        DocNode node = new Heading(1, "Bienvenue");
        return Labels.of(node); // "nœud", alors que l'objet est un Heading
    }
    // #endregion overload
}
