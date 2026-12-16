//! Memento · Billetterie : le brouillon d'une configuration de salle, avec points de restauration.
//! Le brouillon prend lui-même la photo de son état. L'historique garde les photos, sans les lire :
//! il est dans un autre module, donc les champs privés de `Snapshot` lui sont fermés.
//!
//! ```compile_fail,E0616
//! use campus_patterns::gof_behavioral::memento::draft::RoomDraft;
//! let snapshot = RoomDraft::default().save("v1");
//! let _ = snapshot.state; // champ privé
//! ```

use std::collections::VecDeque;

use draft::{RoomDraft, Snapshot};

// #region originator
pub mod draft {
    use std::collections::{BTreeMap, BTreeSet};
    use std::rc::Rc;

    /// Cloner cet état copie deux pointeurs `Rc`, pas les collections.
    #[derive(Clone, Default)]
    struct State {
        prices: Rc<BTreeMap<String, u32>>,
        blocked: Rc<BTreeSet<String>>,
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
    pub struct RoomDraft {
        state: State,
    }

    impl RoomDraft {
        pub fn prices(&self) -> &BTreeMap<String, u32> {
            &self.state.prices
        }

        pub fn blocked(&self) -> &BTreeSet<String> {
            &self.state.blocked
        }

        pub fn set_price(&mut self, zone: &str, cents: u32) {
            // `make_mut` ne copie la collection que si une photo la partage encore.
            Rc::make_mut(&mut self.state.prices).insert(zone.into(), cents);
        }

        pub fn block_seat(&mut self, seat: &str) {
            Rc::make_mut(&mut self.state.blocked).insert(seat.into());
        }

        /// Arrondi à l'euro supérieur : aucun calcul ne permet de retrouver les anciens prix.
        pub fn raise_prices(&mut self, percent: u32) {
            for cents in Rc::make_mut(&mut self.state.prices).values_mut() {
                *cents = (*cents * (100 + percent)).div_ceil(10_000) * 100;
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

    pub fn save(&mut self, draft: &RoomDraft, label: &str) {
        self.points.push_back(draft.save(label));
        if self.points.len() > self.limit {
            self.points.pop_front(); // la plus ancienne est oubliée
        }
    }

    pub fn undo(&mut self, draft: &mut RoomDraft) -> Option<String> {
        let point = self.points.pop_back()?;
        let label = point.label().to_owned();
        draft.restore(point);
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

    fn draft_with_prices() -> RoomDraft {
        let mut draft = RoomDraft::default();
        draft.set_price("orchestre", 4500);
        draft.set_price("balcon", 2990);
        draft
    }

    #[test]
    fn revient_a_l_etat_exact_de_la_photo() {
        let mut draft = draft_with_prices();
        let mut points = RestorePoints::new(20);
        points.save(&draft, "avant la hausse");
        draft.raise_prices(10);
        draft.block_seat("A1");
        assert_eq!(draft.prices()["orchestre"], 5000);
        assert_eq!(draft.prices()["balcon"], 3300);

        assert_eq!(points.undo(&mut draft).as_deref(), Some("avant la hausse"));
        assert_eq!(draft.prices()["orchestre"], 4500);
        assert_eq!(draft.prices()["balcon"], 2990);
        assert!(draft.blocked().is_empty());
        assert_eq!(points.undo(&mut draft), None);
    }

    #[test]
    fn la_hausse_arrondie_ne_s_inverse_pas() {
        let mut draft = RoomDraft::default();
        draft.set_price("orchestre", 4500);
        draft.set_price("loge", 4540);
        draft.raise_prices(10);
        assert!(draft.prices().values().all(|cents| *cents == 5000));
    }

    #[test]
    fn la_photo_partage_ce_qui_n_a_pas_change() {
        let mut draft = draft_with_prices();
        let (prices, blocked) = (
            ptr::from_ref(draft.prices()),
            ptr::from_ref(draft.blocked()),
        );
        draft.set_price("balcon", 3000);
        assert!(ptr::eq(draft.prices(), prices)); // aucune photo : modifié sur place

        let _photo = draft.save("v1");
        assert!(ptr::eq(draft.prices(), prices)); // prendre la photo ne copie rien
        draft.set_price("balcon", 3300);
        assert!(!ptr::eq(draft.prices(), prices)); // seuls les prix sont copiés
        assert!(ptr::eq(draft.blocked(), blocked));
    }

    #[test]
    fn l_historique_est_borne() {
        let draft = RoomDraft::default();
        let mut points = RestorePoints::new(2);
        for label in ["a", "b", "c"] {
            points.save(&draft, label);
        }
        assert_eq!(points.labels(), ["b", "c"]);
    }
}
