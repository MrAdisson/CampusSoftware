//! Flyweight · Billetterie : des dizaines de milliers de places, trois catégories.
//! L'état commun est partagé (`Rc`) ; l'état propre (rang, numéro) reste dans chaque place.

use std::collections::HashMap;
use std::rc::Rc;

// #region flyweight
/// Le poids mouche : état INTRINSÈQUE. Derrière un `Rc`, il n'est accessible qu'en lecture.
#[derive(Debug, PartialEq, Eq, Hash)]
pub struct SeatCategory {
    pub name: &'static str,
    pub price_cents: u64,
    pub color: &'static str,
}

impl SeatCategory {
    /// L'état EXTRINSÈQUE (rang, numéro) est fourni à chaque appel.
    pub fn label(&self, row: &str, seat: u32) -> String {
        format!(
            "{} · rang {row}, place {seat} · {} €",
            self.name,
            self.price_cents / 100
        )
    }
}

/// La fabrique garantit le partage : même clé → même `Rc`.
#[derive(Default)]
pub struct CategoryFactory {
    pool: HashMap<(&'static str, u64, &'static str), Rc<SeatCategory>>,
}

impl CategoryFactory {
    pub fn get(
        &mut self,
        name: &'static str,
        price_cents: u64,
        color: &'static str,
    ) -> Rc<SeatCategory> {
        Rc::clone(
            self.pool
                .entry((name, price_cents, color))
                .or_insert_with(|| {
                    Rc::new(SeatCategory {
                        name,
                        price_cents,
                        color,
                    })
                }),
        )
    }

    pub fn len(&self) -> usize {
        self.pool.len()
    }

    pub fn is_empty(&self) -> bool {
        self.pool.is_empty()
    }
}
// #endregion flyweight

// #region context
/// Chaque place garde son état propre et un `Rc` (un pointeur) vers sa catégorie.
pub struct Seat {
    pub row: String,
    pub number: u32,
    pub category: Rc<SeatCategory>,
}

pub fn build_stadium(factory: &mut CategoryFactory, rows: u32, seats_per_row: u32) -> Vec<Seat> {
    let mut seats = Vec::with_capacity((rows * seats_per_row) as usize);
    for r in 0..rows {
        let category = match r {
            0..10 => factory.get("Carré or", 12000, "gold"),
            10..40 => factory.get("Cat. 1", 6500, "red"),
            _ => factory.get("Cat. 2", 3500, "blue"),
        };
        for n in 1..=seats_per_row {
            seats.push(Seat {
                row: format!("R{}", r + 1),
                number: n,
                category: Rc::clone(&category),
            });
        }
    }
    seats
}
// #endregion context

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dix_mille_places_trois_categories() {
        let mut factory = CategoryFactory::default();
        let seats = build_stadium(&mut factory, 100, 100);
        assert_eq!(seats.len(), 10_000);
        assert_eq!(factory.len(), 3);
        assert!(Rc::ptr_eq(&seats[50].category, &seats[999].category));
        // 6 000 places (rangs 40 à 99) + la fabrique partagent la même catégorie.
        assert_eq!(Rc::strong_count(&seats[9999].category), 6_001);
    }

    #[test]
    fn l_etat_extrinseque_est_fourni_a_l_appel() {
        let seats = build_stadium(&mut CategoryFactory::default(), 100, 100);
        let seat = &seats[4500];
        assert_eq!(
            seat.category.label(&seat.row, seat.number),
            "Cat. 2 · rang R46, place 1 · 35 €"
        );
    }
}
