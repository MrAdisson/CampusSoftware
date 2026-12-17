//! Prototype · le bouton « Dupliquer » sur un modèle d'e-mail.
//! En Rust, le pattern est dans le langage : le trait `Clone`.

// #region prototype
#[derive(Debug, Clone, PartialEq)]
pub struct Block {
    pub kind: String,
    pub content: String,
}

/// `derive(Clone)` écrit `clone()` champ par champ. Les `Vec` et les `String`
/// sont possédés, donc dupliqués : la copie est indépendante de l'original.
#[derive(Debug, Clone, PartialEq)]
pub struct EmailTemplate {
    pub name: String,
    pub subject: String,
    pub blocks: Vec<Block>,
    pub tags: Vec<String>,
}

impl EmailTemplate {
    /// Copie du modèle, puis changements : la syntaxe `..` reprend les autres champs.
    pub fn duplicate(&self, name: &str, subject: &str) -> EmailTemplate {
        EmailTemplate {
            name: name.into(),
            subject: subject.into(),
            ..self.clone()
        }
    }
}

// Partager des données modifiables entre deux copies demanderait de l'écrire
// explicitement (Rc<RefCell<…>>) : le bug de la copie superficielle ne peut pas
// arriver par accident.
// #endregion prototype

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn la_copie_est_independante() {
        let welcome = EmailTemplate {
            name: "Bienvenue".into(),
            subject: "Bienvenue chez nous".into(),
            blocks: vec![Block {
                kind: "title".into(),
                content: "Bonjour !".into(),
            }],
            tags: vec!["onboarding".into()],
        };
        let mut reminder = welcome.duplicate("Relance J+7", "Vous nous manquez");
        reminder.blocks[0].content = "On ne vous voit plus !".into();
        reminder.tags.push("relance".into());
        assert_eq!(welcome.blocks[0].content, "Bonjour !");
        assert_eq!(welcome.tags, ["onboarding"]);
        assert_eq!(reminder.subject, "Vous nous manquez");
    }
}
