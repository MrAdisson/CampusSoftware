//! Responsabilité unique · Billetterie : deux services lisent les mêmes billets.
//! La comptabilité verse sa part à l'organisateur, l'accueil prévoit l'affluence.
//! Les montants sont en centimes.

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Status {
    Valid,
    Cancelled,
    /// Annulé trop tard pour être remboursé.
    LateCancelled,
}

pub struct Ticket {
    pub price: u64,
    pub status: Status,
}

// #region before
pub struct EventReport {
    pub tickets: Vec<Ticket>,
}

impl EventReport {
    /// Demandé par la comptabilité : la somme due à l'organisateur.
    pub fn payout(&self) -> u64 {
        self.counted().map(|t| t.price).sum()
    }

    /// Demandé par l'accueil : le nombre de personnes attendues.
    pub fn headcount(&self) -> usize {
        self.counted().count()
    }

    // Modifié pour la comptabilité : une annulation tardive reste due.
    // L'accueil n'a rien demandé, mais son chiffre a changé aussi.
    fn counted(&self) -> impl Iterator<Item = &Ticket> {
        self.tickets
            .iter()
            .filter(|t| t.status != Status::Cancelled)
    }
}
// #endregion before

// #region after
// #region payout
/// Ne change que si la comptabilité le demande.
pub mod payout {
    use super::{Status, Ticket};

    pub fn total(tickets: &[Ticket]) -> u64 {
        let due = tickets.iter().filter(|t| t.status != Status::Cancelled);
        due.map(|t| t.price).sum()
    }
}
// #endregion payout

// #region headcount
/// Ne change que si l'accueil le demande.
pub mod headcount {
    use super::{Status, Ticket};

    pub fn expected(tickets: &[Ticket]) -> usize {
        let valid = tickets.iter().filter(|t| t.status == Status::Valid);
        valid.count()
    }
}
// #endregion headcount
// #endregion after

#[cfg(test)]
mod tests {
    use super::*;

    fn tickets() -> Vec<Ticket> {
        use Status::{Cancelled, LateCancelled, Valid};
        [Valid, Valid, LateCancelled, Cancelled]
            .map(|status| Ticket {
                price: 4500,
                status,
            })
            .into()
    }

    #[test]
    fn avant_la_regle_de_la_comptabilite_fausse_le_chiffre_de_l_accueil() {
        let report = EventReport { tickets: tickets() };
        assert_eq!(report.payout(), 13500); // juste : l'annulation tardive reste due
        assert_eq!(report.headcount(), 3); // faux : seules 2 personnes viendront
    }

    #[test]
    fn apres_chaque_service_a_sa_regle() {
        assert_eq!(payout::total(&tickets()), 13500);
        assert_eq!(headcount::expected(&tickets()), 2);
    }
}
