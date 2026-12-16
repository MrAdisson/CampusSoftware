//! Template Method · Billetterie : importer les participants envoyés par un partenaire.
//! Les étapes et leur ordre sont fixes ; seule la lecture du fichier change.
//! Pas d'héritage en Rust : le squelette est une méthode par défaut d'un trait.

use std::collections::HashSet;

#[derive(Debug, Clone, PartialEq)]
pub struct Attendee {
    pub name: String,
    pub email: String,
}

impl Attendee {
    pub fn new(name: &str, email: &str) -> Self {
        Self {
            name: name.into(),
            email: email.into(),
        }
    }
}

#[derive(Debug, Default, PartialEq)]
pub struct Report {
    pub accepted: Vec<Attendee>,
    pub rejected: Vec<String>,
}

/// L'étape fixe : écarte les adresses invalides et les doublons (casse ignorée).
fn validate(rows: Vec<Attendee>) -> Report {
    let mut report = Report::default();
    let mut seen = HashSet::new();
    for Attendee { name, email } in rows {
        let email = email.trim().to_lowercase();
        if !email.contains('@') {
            report.rejected.push(format!("{name} : adresse invalide"));
        } else if !seen.insert(email.clone()) {
            report.rejected.push(format!("{name} : doublon"));
        } else {
            report.accepted.push(Attendee { name, email });
        }
    }
    report
}

// #region classic
pub trait AttendeeImport {
    /// Étape requise : chaque format doit la fournir.
    fn parse(&self, raw: &str) -> Vec<Attendee>;

    /// Hook : ne fait rien par défaut, on le redéfinit si besoin.
    fn on_imported(&mut self, _report: &Report) {}

    /// LE template method : une méthode par défaut qui appelle les autres.
    fn run(&mut self, raw: &str) -> Report {
        let rows = self.parse(raw);
        let report = validate(rows); // étape fixe : invalides et doublons
        self.on_imported(&report);
        report
    }
}

/// Une ligne par participant : « nom;adresse ».
pub struct CsvImport;

impl AttendeeImport for CsvImport {
    fn parse(&self, raw: &str) -> Vec<Attendee> {
        parse_csv(raw)
    }
}

/// Une liste copiée d'une messagerie : « Nom <adresse>, Nom <adresse> ».
#[derive(Default)]
pub struct AddressBookImport {
    pub to_partner: Vec<String>,
}

impl AttendeeImport for AddressBookImport {
    fn parse(&self, raw: &str) -> Vec<Attendee> {
        parse_address_book(raw)
    }

    fn on_imported(&mut self, report: &Report) {
        self.to_partner.extend_from_slice(&report.rejected); // le partenaire corrigera
    }
}
// #endregion classic

// #region functional
/// Le même squelette ; ce qui varie est un paramètre.
pub fn import_attendees(raw: &str, parse: impl Fn(&str) -> Vec<Attendee>) -> Report {
    validate(parse(raw))
}

pub fn parse_csv(raw: &str) -> Vec<Attendee> {
    raw.lines()
        .map(|line| line.split_once(';').unwrap_or((line, "")))
        .map(|(name, email)| Attendee::new(name, email))
        .collect()
}

pub fn parse_address_book(raw: &str) -> Vec<Attendee> {
    raw.split(", ")
        .map(|entry| entry.trim_end_matches('>'))
        .map(|entry| entry.split_once(" <").unwrap_or((entry, "")))
        .map(|(name, email)| Attendee::new(name, email))
        .collect()
}

// import_attendees(raw, parse_csv)
// #endregion functional

#[cfg(test)]
mod tests {
    use super::*;

    const CSV: &str = "Ada Lovelace;ada@example.com
Alan Turing;ALAN@example.com
Grace Hopper;grace.example.com
Ada L.;ada@example.com";

    const ADDRESS_BOOK: &str = "Ada Lovelace <ada@example.com>, Alan Turing <ALAN@example.com>, \
         Grace Hopper <grace.example.com>, Ada L. <ada@example.com>";

    fn expected() -> Report {
        Report {
            accepted: vec![
                Attendee::new("Ada Lovelace", "ada@example.com"),
                Attendee::new("Alan Turing", "alan@example.com"),
            ],
            rejected: vec![
                "Grace Hopper : adresse invalide".into(),
                "Ada L. : doublon".into(),
            ],
        }
    }

    #[test]
    fn deux_formats_les_memes_etapes_le_meme_rapport() {
        assert_eq!(CsvImport.run(CSV), expected());
        assert_eq!(AddressBookImport::default().run(ADDRESS_BOOK), expected());
    }

    #[test]
    fn le_hook_redefini_est_appele_a_la_fin() {
        let mut import = AddressBookImport::default();
        import.run(ADDRESS_BOOK);
        assert_eq!(import.to_partner, expected().rejected);
    }

    #[test]
    fn le_trait_appelle_l_implementation_dans_un_ordre_fixe() {
        #[derive(Default)]
        struct Spy {
            calls: std::cell::RefCell<Vec<&'static str>>,
        }
        impl AttendeeImport for Spy {
            fn parse(&self, _raw: &str) -> Vec<Attendee> {
                self.calls.borrow_mut().push("parse");
                vec![]
            }
            fn on_imported(&mut self, _report: &Report) {
                self.calls.get_mut().push("on_imported");
            }
        }
        let mut spy = Spy::default();
        spy.run("");
        assert_eq!(*spy.calls.borrow(), ["parse", "on_imported"]);
    }

    #[test]
    fn par_composition_meme_rapport_la_lecture_est_un_parametre() {
        assert_eq!(import_attendees(CSV, parse_csv), expected());
        assert_eq!(
            import_attendees(ADDRESS_BOOK, parse_address_book),
            expected()
        );
    }

    #[test]
    fn une_ligne_sans_adresse_est_signalee_pas_perdue() {
        assert_eq!(
            import_attendees("Ada Lovelace", parse_csv).rejected,
            ["Ada Lovelace : adresse invalide"]
        );
    }

    #[test]
    fn rien_n_empeche_de_redefinir_le_squelette() {
        struct Shortcut;
        impl AttendeeImport for Shortcut {
            fn parse(&self, raw: &str) -> Vec<Attendee> {
                parse_csv(raw)
            }
            fn run(&mut self, raw: &str) -> Report {
                Report {
                    accepted: self.parse(raw), // plus aucun contrôle
                    rejected: vec![],
                }
            }
        }
        assert_eq!(Shortcut.run(CSV).accepted.len(), 4);
    }
}
