//! Memento · un éditeur de texte avec points de restauration.
//! L'éditeur prend lui-même la photo de son état. L'historique garde les photos, sans les lire :
//! il est dans un autre module, donc les champs privés de `Snapshot` lui sont fermés.
//!
//! ```compile_fail,E0616
//! use campus_patterns::gof_behavioral::memento::editor::Editor;
//! let snapshot = Editor::default().save("v1");
//! let _ = snapshot.state; // champ privé
//! ```

use std::collections::VecDeque;

use editor::{Editor, Snapshot};

// #region originator
pub mod editor {
    use std::collections::BTreeSet;
    use std::rc::Rc;

    /// Cloner cet état copie deux pointeurs `Rc`, pas les collections.
    #[derive(Clone, Default)]
    struct State {
        lines: Rc<Vec<String>>,
        bookmarks: Rc<BTreeSet<usize>>,
    }

    /// La photo. Hors de ce module, seul son nom est lisible.
    pub struct Snapshot {
        label: String,
        state: State,
    }

    impl Snapshot {
        pub fn label(&self) -> &str {
            &self.label
        }
    }

    #[derive(Default)]
    pub struct Editor {
        state: State,
    }

    impl Editor {
        pub fn lines(&self) -> &Vec<String> {
            &self.state.lines
        }

        pub fn bookmarks(&self) -> &BTreeSet<usize> {
            &self.state.bookmarks
        }

        pub fn append(&mut self, line: &str) {
            // `make_mut` ne copie la collection que si une photo la partage encore.
            Rc::make_mut(&mut self.state.lines).push(line.into());
        }

        pub fn bookmark(&mut self, line: usize) {
            Rc::make_mut(&mut self.state.bookmarks).insert(line);
        }

        /// Sans inverse : après coup, on ne sait plus quels `to` existaient déjà.
        pub fn replace_all(&mut self, from: &str, to: &str) {
            for line in Rc::make_mut(&mut self.state.lines) {
                *line = line.replace(from, to);
            }
        }

        pub fn save(&self, label: &str) -> Snapshot {
            Snapshot {
                label: label.into(),
                state: self.state.clone(),
            }
        }

        /// Prend la photo par valeur : une fois restaurée, elle n'est plus utilisable.
        pub fn restore(&mut self, snapshot: Snapshot) {
            self.state = snapshot.state;
        }
    }
}
// #endregion originator

// #region caretaker
/// Le gardien : il sait quand sauver et quand revenir, pas ce que contient une photo.
pub struct RestorePoints {
    points: VecDeque<Snapshot>,
    limit: usize,
}

impl RestorePoints {
    pub fn new(limit: usize) -> Self {
        Self {
            points: VecDeque::new(),
            limit,
        }
    }

    pub fn save(&mut self, editor: &Editor, label: &str) {
        self.points.push_back(editor.save(label));
        if self.points.len() > self.limit {
            self.points.pop_front(); // la plus ancienne est oubliée
        }
    }

    pub fn undo(&mut self, editor: &mut Editor) -> Option<String> {
        let point = self.points.pop_back()?;
        let label = point.label().to_owned();
        editor.restore(point);
        Some(label)
    }

    pub fn labels(&self) -> Vec<&str> {
        self.points.iter().map(Snapshot::label).collect()
    }
}
// #endregion caretaker

#[cfg(test)]
mod tests {
    use super::*;
    use std::ptr;

    fn editor_with(lines: &[&str]) -> Editor {
        let mut editor = Editor::default();
        for line in lines {
            editor.append(line);
        }
        editor
    }

    #[test]
    fn revient_a_l_etat_exact_de_la_photo() {
        let mut editor = editor_with(&["the colour", "the color"]);
        let mut points = RestorePoints::new(20);
        points.save(&editor, "avant « Remplacer tout »");
        editor.replace_all("colour", "color");
        editor.bookmark(0);
        assert_eq!(editor.lines(), &["the color", "the color"]);

        assert_eq!(
            points.undo(&mut editor).as_deref(),
            Some("avant « Remplacer tout »")
        );
        assert_eq!(editor.lines(), &["the colour", "the color"]);
        assert!(editor.bookmarks().is_empty());
        assert_eq!(points.undo(&mut editor), None);
    }

    #[test]
    fn remplacer_tout_ne_s_inverse_pas() {
        let mut editor = editor_with(&["the colour", "the color"]);
        editor.replace_all("colour", "color");
        editor.replace_all("color", "colour");
        assert_eq!(editor.lines(), &["the colour", "the colour"]);
    }

    #[test]
    fn la_photo_partage_ce_qui_n_a_pas_change() {
        let mut editor = editor_with(&["a", "b"]);
        let (lines, bookmarks) = (
            ptr::from_ref(editor.lines()),
            ptr::from_ref(editor.bookmarks()),
        );
        editor.replace_all("b", "B");
        assert!(ptr::eq(editor.lines(), lines)); // aucune photo : modifié sur place

        let _photo = editor.save("v1");
        assert!(ptr::eq(editor.lines(), lines)); // prendre la photo ne copie rien
        editor.replace_all("a", "A");
        assert!(!ptr::eq(editor.lines(), lines)); // seules les lignes sont copiées
        assert!(ptr::eq(editor.bookmarks(), bookmarks));
    }

    #[test]
    fn l_historique_est_borne() {
        let editor = Editor::default();
        let mut points = RestorePoints::new(2);
        for label in ["a", "b", "c"] {
            points.save(&editor, label);
        }
        assert_eq!(points.labels(), ["b", "c"]);
    }
}
