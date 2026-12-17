//! Substitution de Liskov · Billetterie : des contingents de places interchangeables.
//! Le contrat ne tient pas dans les types : il est dans la documentation, et dans un test.

// #region contract
/// Le refus fait partie de la signature : l'appelant sait qu'il peut arriver.
#[derive(Debug, PartialEq, Eq)]
pub struct Refused(pub String);

pub trait SeatPool {
    /// Places restantes.
    fn remaining(&self) -> u32;
    /// Le plus grand nombre de places qu'une commande peut prendre.
    fn bookable(&self) -> u32;
    /// Si 1 ≤ n ≤ bookable() : réussit, et remaining() baisse de n.
    fn reserve(&mut self, n: u32) -> Result<(), Refused>;
}

pub struct RoomPool {
    free: u32,
}

impl RoomPool {
    pub fn new(free: u32) -> Self {
        Self { free }
    }
}

impl SeatPool for RoomPool {
    fn remaining(&self) -> u32 {
        self.free
    }
    fn bookable(&self) -> u32 {
        self.free
    }
    fn reserve(&mut self, n: u32) -> Result<(), Refused> {
        if n < 1 || n > self.free {
            return Err(Refused(format!("{n} places impossibles")));
        }
        self.free -= n;
        Ok(())
    }
}

/// Écrit pour n'importe quel contingent, d'après le contrat.
pub fn book_group(pool: &mut dyn SeatPool, size: u32) -> bool {
    if size < 1 || size > pool.bookable() {
        return false;
    }
    pool.reserve(size)
        .expect("le contrat dit que reserve réussit");
    true
}
// #endregion contract

// #region broken
/// Compile, mais exige plus que le contrat : 4 places au plus, sans le dire.
pub struct BrokenClubPool(pub RoomPool);

impl SeatPool for BrokenClubPool {
    fn remaining(&self) -> u32 {
        self.0.remaining()
    }
    fn bookable(&self) -> u32 {
        self.0.bookable() // promet 10 places…
    }
    fn reserve(&mut self, n: u32) -> Result<(), Refused> {
        if n > 4 {
            return Err(Refused("4 places au maximum".into())); // … et refuse la 5e
        }
        self.0.reserve(n)
    }
}
// #endregion broken

// #region fixed
/// La même limite, annoncée par le contrat : l'appelant n'a pas de surprise.
pub struct ClubPool(pub RoomPool);

impl SeatPool for ClubPool {
    fn remaining(&self) -> u32 {
        self.0.remaining()
    }
    fn bookable(&self) -> u32 {
        self.0.bookable().min(4)
    }
    fn reserve(&mut self, n: u32) -> Result<(), Refused> {
        if n > self.bookable() {
            return Err(Refused(format!("{n} places impossibles")));
        }
        self.0.reserve(n)
    }
}
// #endregion fixed

#[cfg(test)]
mod tests {
    use super::*;

    // #region contract-test
    /// Le contrat, écrit une fois, et vérifié sur chaque implémentation.
    fn check_contract<P: SeatPool>(create: impl Fn() -> P) -> Result<(), Refused> {
        for n in 1..=create().bookable() {
            let mut pool = create();
            let before = pool.remaining();
            pool.reserve(n)?; // ne doit pas être refusé
            assert_eq!(pool.remaining(), before - n);
        }
        Ok(())
    }

    #[test]
    fn contrat_tenu() {
        assert_eq!(check_contract(|| RoomPool::new(10)), Ok(()));
        assert_eq!(check_contract(|| ClubPool(RoomPool::new(10))), Ok(()));
    }

    #[test]
    fn contrat_trahi_par_broken_club_pool() {
        assert_eq!(
            check_contract(|| BrokenClubPool(RoomPool::new(10))),
            Err(Refused("4 places au maximum".into()))
        );
    }
    // #endregion contract-test

    #[test]
    fn l_appelant_obtient_une_reponse_claire_avec_les_contingents_fideles() {
        assert!(book_group(&mut RoomPool::new(10), 6));
        assert!(!book_group(&mut ClubPool(RoomPool::new(10)), 6));
        assert!(book_group(&mut ClubPool(RoomPool::new(10)), 4));
    }

    #[test]
    #[should_panic(expected = "le contrat dit que reserve réussit")]
    fn l_appelant_panique_avec_le_contingent_infidele() {
        book_group(&mut BrokenClubPool(RoomPool::new(10)), 6);
    }
}
