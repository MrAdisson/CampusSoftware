//! Ségrégation des interfaces · Billetterie : le guichet vend et rembourse, le portique
//! à l'entrée ne fait que contrôler. Le même objet sert les deux.

use std::collections::HashSet;

// #region before
/// Un seul trait, calqué sur tout ce que sait faire le guichet.
pub trait TicketOffice {
    fn sell(&mut self, event: &str) -> String;
    fn refund(&mut self, code: &str) -> Result<(), String>;
    fn scan(&mut self, code: &str) -> bool;
}

/// Le portique ne contrôle que des billets, mais il dépend aussi de la vente.
pub fn open_gate_before(office: &mut impl TicketOffice, code: &str) -> &'static str {
    if office.scan(code) {
        "ouvert"
    } else {
        "fermé"
    }
}
// #endregion before

// #region clients
/// Ce dont le portique a besoin, écrit à côté du portique.
pub trait TicketScanner {
    fn scan(&mut self, code: &str) -> bool;
}

pub fn open_gate(scanner: &mut impl TicketScanner, code: &str) -> &'static str {
    if scanner.scan(code) {
        "ouvert"
    } else {
        "fermé"
    }
}

/// Un échange rembourse puis revend : ce client a besoin des deux méthodes.
pub trait TicketDesk {
    fn sell(&mut self, event: &str) -> String;
    fn refund(&mut self, code: &str) -> Result<(), String>;
}

pub fn exchange(desk: &mut impl TicketDesk, code: &str, new_event: &str) -> Result<String, String> {
    desk.refund(code)?;
    Ok(desk.sell(new_event))
}
// #endregion clients

// #region office
/// Un seul type sert les deux clients, avec un bloc `impl` par trait.
#[derive(Default)]
pub struct BoxOffice {
    valid: HashSet<String>,
    sold: u32,
}

impl TicketDesk for BoxOffice {
    fn sell(&mut self, event: &str) -> String {
        self.sold += 1;
        let code = format!("{event}-{}", self.sold);
        self.valid.insert(code.clone());
        code
    }
    fn refund(&mut self, code: &str) -> Result<(), String> {
        if self.valid.remove(code) {
            Ok(())
        } else {
            Err(format!("Billet non remboursable : {code}"))
        }
    }
}

impl TicketScanner for BoxOffice {
    /// Un billet ne passe qu'une fois.
    fn scan(&mut self, code: &str) -> bool {
        self.valid.remove(code)
    }
}
// #endregion office

#[cfg(test)]
mod tests {
    use super::*;

    struct FakeOffice;
    impl TicketOffice for FakeOffice {
        fn sell(&mut self, _: &str) -> String {
            unimplemented!("inutile ici")
        }
        fn refund(&mut self, _: &str) -> Result<(), String> {
            unimplemented!("inutile ici")
        }
        fn scan(&mut self, _: &str) -> bool {
            true
        }
    }

    struct FakeScanner;
    impl TicketScanner for FakeScanner {
        fn scan(&mut self, _: &str) -> bool {
            true
        }
    }

    #[test]
    fn le_portique_se_teste_avec_un_faux_objet() {
        assert_eq!(open_gate_before(&mut FakeOffice, "rock-1"), "ouvert");
        assert_eq!(open_gate(&mut FakeScanner, "rock-1"), "ouvert");
    }

    #[test]
    fn la_meme_billetterie_sert_le_portique_et_le_guichet() {
        let mut office = BoxOffice::default();
        let rock = office.sell("rock");
        let jazz = exchange(&mut office, &rock, "jazz").unwrap();
        assert_eq!(jazz, "jazz-2");
        assert_eq!(open_gate(&mut office, &rock), "fermé"); // échangé
        assert_eq!(open_gate(&mut office, &jazz), "ouvert");
        assert_eq!(open_gate(&mut office, &jazz), "fermé"); // déjà utilisé
    }
}
