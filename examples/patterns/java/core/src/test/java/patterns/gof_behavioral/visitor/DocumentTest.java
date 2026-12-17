package patterns.gof_behavioral.visitor;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import patterns.gof_behavioral.visitor.Document.*;

class DocumentTest {
    private final List<DocNode> doc = List.of(
            new Heading(1, "Bienvenue"), new Paragraph("Un court texte de cinq mots."), new Image("logo.png", "Logo"));

    @Test
    void deuxOperationsSansToucherAuxClasses() {
        assertThat(String.join("", Document.visitAll(doc, new HtmlVisitor())))
                .isEqualTo("<h1>Bienvenue</h1><p>Un court texte de cinq mots.</p><img src=\"logo.png\" alt=\"Logo\">");
        assertThat(Document.visitAll(doc, new WordCountVisitor()).stream().mapToInt(Integer::intValue).sum())
                .isEqualTo(7);
    }

    @Test
    void laSurchargeSuitLeTypeDeclare() {
        assertThat(Document.labelWithoutAccept()).isEqualTo("nœud");
    }

    @Test
    void formeModerne() {
        assertThat(SealedDocument.toHtml(new SealedDocument.Heading(2, "Plan"))).isEqualTo("<h2>Plan</h2>");
        assertThat(SealedDocument.wordCount(new SealedDocument.Image("a.png", "A"))).isZero();
    }
}
