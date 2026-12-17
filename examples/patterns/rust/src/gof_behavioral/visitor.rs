//! Visitor · un document en arbre (titre, paragraphe, image). On lui ajoute des opérations
//! (HTML, comptage de mots, sommaire…) sans modifier les types des nœuds.
//!
//! Un `match` qui oublie une variante ne compile pas :
//!
//! ```compile_fail,E0004
//! use campus_patterns::gof_behavioral::visitor::Node;
//!
//! fn word_count(node: &Node) -> usize {
//!     match node {
//!         Node::Heading(_) => 1,
//!         Node::Paragraph(_) => 1,
//!     }
//! }
//! ```

fn words(text: &str) -> usize {
    text.split_whitespace().count()
}

// #region elements
pub struct Heading {
    pub level: u8,
    pub text: String,
}
pub struct Paragraph {
    pub text: String,
}
pub struct Image {
    pub src: String,
    pub alt: String,
}

pub enum Node {
    Heading(Heading),
    Paragraph(Paragraph),
    Image(Image),
}
// #endregion elements

// #region modern
/// Une opération = une fonction. Pas de bras `_` : une variante oubliée ne compile pas.
pub fn to_html(node: &Node) -> String {
    match node {
        Node::Heading(h) => format!("<h{0}>{1}</h{0}>", h.level, h.text),
        Node::Paragraph(p) => format!("<p>{}</p>", p.text),
        Node::Image(i) => format!("<img src=\"{}\" alt=\"{}\">", i.src, i.alt),
    }
}

pub fn word_count(node: &Node) -> usize {
    match node {
        Node::Heading(h) => words(&h.text),
        Node::Paragraph(p) => words(&p.text),
        Node::Image(_) => 0, // le texte alternatif ne compte pas
    }
}
// #endregion modern

// #region visitors
/// Les méthodes ont un corps vide par défaut : un visiteur n'écrit que celles qui l'intéressent.
pub trait NodeVisitor {
    fn visit_heading(&mut self, _node: &Heading) {}
    fn visit_paragraph(&mut self, _node: &Paragraph) {}
    fn visit_image(&mut self, _node: &Image) {}
}

/// Le parcours, écrit une fois. Le `match` remplace `accept`.
pub fn walk_document(visitor: &mut impl NodeVisitor, doc: &[Node]) {
    for node in doc {
        match node {
            Node::Heading(h) => visitor.visit_heading(h),
            Node::Paragraph(p) => visitor.visit_paragraph(p),
            Node::Image(i) => visitor.visit_image(i),
        }
    }
}

/// Un visiteur qui ne s'intéresse qu'aux titres, et garde un état : le sommaire.
#[derive(Default)]
pub struct Outline {
    pub entries: Vec<String>,
}

impl NodeVisitor for Outline {
    fn visit_heading(&mut self, node: &Heading) {
        let indent = "  ".repeat(usize::from(node.level.saturating_sub(1)));
        self.entries.push(format!("{indent}{}", node.text));
    }
}
// #endregion visitors

#[cfg(test)]
mod tests {
    use super::*;

    fn doc() -> Vec<Node> {
        vec![
            Node::Heading(Heading {
                level: 1,
                text: "Bienvenue".into(),
            }),
            Node::Paragraph(Paragraph {
                text: "Un court texte de cinq mots.".into(),
            }),
            Node::Heading(Heading {
                level: 2,
                text: "Installation".into(),
            }),
            Node::Image(Image {
                src: "logo.png".into(),
                alt: "Logo".into(),
            }),
        ]
    }

    #[test]
    fn deux_operations_sans_toucher_aux_types() {
        let doc = doc();
        assert_eq!(to_html(&doc[0]), "<h1>Bienvenue</h1>");
        assert_eq!(doc.iter().map(word_count).sum::<usize>(), 8);
    }

    #[test]
    fn un_visiteur_avec_etat_ne_traite_que_ce_qui_l_interesse() {
        let mut outline = Outline::default();
        walk_document(&mut outline, &doc());
        assert_eq!(outline.entries, ["Bienvenue", "  Installation"]);
    }
}
