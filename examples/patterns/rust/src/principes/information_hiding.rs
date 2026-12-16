//! Masquage d'information · Billetterie : une rangée de places numérotées à partir de 1.
//! La décision à cacher : comment on retient les places vendues.

use std::collections::HashSet;

// #region leaky
/// Le champ est privé et le prêt est en lecture seule : l'appelant ne peut rien casser.
/// Mais il connaît la décision : une case par place, la case 0 = place 1.
pub struct LeakyRow {
    sold: Vec<bool>,
}

impl LeakyRow {
    pub fn new(size: usize) -> Self {
        Self {
            sold: vec![false; size],
        }
    }

    pub fn sold(&self) -> &[bool] {
        &self.sold
    }
}

/// Chez l'appelant : le tableau et son décalage d'indice font partie du contrat.
pub fn is_free_from_outside(row: &LeakyRow, seat: usize) -> bool {
    !row.sold()[seat - 1]
}
// #endregion leaky

// #region hidden
/// Ce que les autres modules connaissent : des questions et des actions, aucun format.
pub trait SeatRow {
    fn is_free(&self, seat: u32) -> bool;
    /// Renvoie `false` si la place n'existe pas ou est déjà vendue.
    fn sell(&mut self, seat: u32) -> bool;
    fn free_count(&self) -> u32;
}

/// Première décision : un ensemble des places vendues.
pub fn seat_row(size: u32) -> impl SeatRow {
    SetSeatRow {
        size,
        sold: HashSet::new(),
    }
}

struct SetSeatRow {
    size: u32,
    sold: HashSet<u32>,
}

impl SeatRow for SetSeatRow {
    fn is_free(&self, seat: u32) -> bool {
        (1..=self.size).contains(&seat) && !self.sold.contains(&seat)
    }

    fn sell(&mut self, seat: u32) -> bool {
        self.is_free(seat) && self.sold.insert(seat)
    }

    fn free_count(&self) -> u32 {
        self.size - self.sold.len() as u32
    }
}
// #endregion hidden

// #region swapped
/// La décision change (un bit par place, 64 au plus) ; le trait et ses appelants restent.
pub fn compact_seat_row(size: u32) -> impl SeatRow {
    assert!(size <= u64::BITS, "64 places au plus par rangée");
    CompactSeatRow { size, sold: 0 }
}

struct CompactSeatRow {
    size: u32,
    sold: u64,
}

impl SeatRow for CompactSeatRow {
    fn is_free(&self, seat: u32) -> bool {
        (1..=self.size).contains(&seat) && self.sold & (1 << (seat - 1)) == 0
    }

    fn sell(&mut self, seat: u32) -> bool {
        if !self.is_free(seat) {
            return false;
        }
        self.sold |= 1 << (seat - 1);
        true
    }

    fn free_count(&self) -> u32 {
        self.size - self.sold.count_ones()
    }
}
// #endregion swapped

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn avant_l_appelant_connait_le_tableau_et_son_decalage() {
        let mut row = LeakyRow::new(5);
        row.sold[2] = true; // possible ici : même module. Ailleurs, `sold()` ne prête qu'en lecture.
        assert!(!is_free_from_outside(&row, 3));
    }

    // Les mêmes tests pour les deux décisions : l'appelant ne peut pas les distinguer.
    fn both_decisions() -> [Box<dyn SeatRow>; 2] {
        [Box::new(seat_row(5)), Box::new(compact_seat_row(5))]
    }

    #[test]
    fn vend_une_place_une_seule_fois() {
        for mut row in both_decisions() {
            assert!(row.sell(3));
            assert!(!row.sell(3));
            assert!(!row.is_free(3));
            assert_eq!(row.free_count(), 4);
        }
    }

    #[test]
    fn refuse_une_place_qui_n_existe_pas() {
        for mut row in both_decisions() {
            assert!(!row.sell(0));
            assert!(!row.sell(6));
            assert_eq!(row.free_count(), 5);
        }
    }
}
