//! Composition plutôt qu'héritage · Billetterie : compter les scans à l'entrée d'une salle.
//! Un billet scanné deux fois compte pour deux scans, mais pour une seule entrée.

use std::collections::HashSet;

// #region contract
pub trait TicketRegister {
    fn add(&mut self, code: &str);

    /// Méthode par défaut : du code partagé, sans classe de base.
    fn add_all(&mut self, codes: &[&str]) {
        for code in codes {
            self.add(code);
        }
    }

    fn size(&self) -> usize;
}
// #endregion contract

/// Garde la méthode par défaut : `add_all` passe par `add`.
#[derive(Default)]
pub struct SimpleRegister {
    codes: HashSet<String>,
}

impl TicketRegister for SimpleRegister {
    fn add(&mut self, code: &str) {
        self.codes.insert(code.to_owned());
    }

    fn size(&self) -> usize {
        self.codes.len()
    }
}

/// Même contrat, autre détail interne : `add_all` ne passe pas par `add`.
#[derive(Default)]
pub struct BulkRegister {
    codes: HashSet<String>,
}

impl TicketRegister for BulkRegister {
    fn add(&mut self, code: &str) {
        self.codes.insert(code.to_owned());
    }

    fn add_all(&mut self, codes: &[&str]) {
        self.codes.extend(codes.iter().map(|code| code.to_string()));
    }

    fn size(&self) -> usize {
        self.codes.len()
    }
}

// #region composition
/// On contient un registre, quel qu'il soit, et on lui délègue le travail.
pub struct CountingRegister<R> {
    inner: R,
    pub scans: usize,
}

impl<R: TicketRegister> CountingRegister<R> {
    pub fn new(inner: R) -> Self {
        Self { inner, scans: 0 }
    }
}

impl<R: TicketRegister> TicketRegister for CountingRegister<R> {
    fn add(&mut self, code: &str) {
        self.scans += 1;
        self.inner.add(code);
    }

    fn add_all(&mut self, codes: &[&str]) {
        self.scans += codes.len();
        self.inner.add_all(codes); // s'il appelle add(), c'est le sien, pas le nôtre
    }

    fn size(&self) -> usize {
        self.inner.size()
    }
}
// #endregion composition

// #region functions
/// Une règle de prix est une fonction : des centimes vers des centimes.
pub type PriceRule = fn(u64) -> u64;

pub fn student(cents: u64) -> u64 {
    cents * 80 / 100
}

pub fn early_bird(cents: u64) -> u64 {
    cents.saturating_sub(500)
}

pub fn service_fee(cents: u64) -> u64 {
    cents + 150
}

/// Les règles s'appliquent dans l'ordre de la liste.
pub fn price_of(base_cents: u64, rules: &[PriceRule]) -> u64 {
    rules.iter().fold(base_cents, |cents, rule| rule(cents))
}
// #endregion functions

#[cfg(test)]
mod tests {
    use super::*;

    const BATCH: [&str; 3] = ["A1", "A2", "A3"];

    fn scans_and_size(inner: impl TicketRegister) -> (usize, usize) {
        let mut register = CountingRegister::new(inner);
        register.add_all(&BATCH);
        register.add("A1"); // déjà scanné : un scan de plus, pas une entrée de plus
        (register.scans, register.size())
    }

    #[test]
    fn par_composition_le_compte_est_juste_quel_que_soit_le_registre() {
        assert_eq!(scans_and_size(SimpleRegister::default()), (4, 3));
        assert_eq!(scans_and_size(BulkRegister::default()), (4, 3));
    }

    #[test]
    fn combine_les_regles_sans_classe_par_combinaison() {
        assert_eq!(price_of(4000, &[]), 4000);
        assert_eq!(price_of(4000, &[student, service_fee]), 3350);
    }

    #[test]
    fn l_ordre_des_regles_compte() {
        assert_eq!(price_of(4000, &[student, early_bird]), 2700);
        assert_eq!(price_of(4000, &[early_bird, student]), 2800);
    }
}
