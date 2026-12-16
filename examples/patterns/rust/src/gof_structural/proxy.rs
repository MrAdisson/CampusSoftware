//! Proxy · Billetterie : même interface (trait) que le vrai objet, et contrôle de l'accès à lui.
//! Deux variantes du GoF : protection (droits) et virtuel (création différée).

use std::cell::OnceCell;
use std::collections::HashMap;

// ── Proxy de protection ─────────────────────────────────────────────
pub trait EventAdmin {
    fn cancel(&mut self, event_id: &str) -> Result<String, String>;
}

#[derive(Default)]
pub struct RealEventAdmin {
    pub cancelled: Vec<String>,
}

impl EventAdmin for RealEventAdmin {
    fn cancel(&mut self, event_id: &str) -> Result<String, String> {
        self.cancelled.push(event_id.into());
        Ok(format!("{event_id} annulé"))
    }
}

#[derive(PartialEq)]
pub enum Role {
    Organizer,
    Staff,
}

// #region protection
/// Même trait ; vérifie le droit, puis transmet (ou refuse).
pub struct GuardedEventAdmin<A> {
    pub real: A,
    pub role: Role,
}

impl<A: EventAdmin> EventAdmin for GuardedEventAdmin<A> {
    fn cancel(&mut self, event_id: &str) -> Result<String, String> {
        if self.role != Role::Organizer {
            return Err("accès refusé".into());
        }
        self.real.cancel(event_id)
    }
}
// #endregion protection

// ── Proxy virtuel ───────────────────────────────────────────────────
pub trait SeatMap {
    fn free(&self, section: &str) -> u32;
}

/// Le vrai objet : coûteux à construire (gros fichier, appel réseau…).
pub struct LoadedSeatMap(HashMap<String, u32>);

impl LoadedSeatMap {
    pub fn load(venue_id: &str) -> Self {
        let fosse = u32::try_from(venue_id.len()).unwrap_or(0) * 100;
        Self(HashMap::from([
            ("fosse".into(), fosse),
            ("balcon".into(), 80),
        ]))
    }
}

impl SeatMap for LoadedSeatMap {
    fn free(&self, section: &str) -> u32 {
        self.0.get(section).copied().unwrap_or(0)
    }
}

// #region virtual
/// Même trait ; le vrai plan n'est créé qu'au premier appel (`OnceCell`).
pub struct LazySeatMap {
    venue_id: String,
    real: OnceCell<LoadedSeatMap>,
}

impl LazySeatMap {
    pub fn new(venue_id: &str) -> Self {
        Self {
            venue_id: venue_id.into(),
            real: OnceCell::new(),
        }
    }

    pub fn is_loaded(&self) -> bool {
        self.real.get().is_some()
    }
}

impl SeatMap for LazySeatMap {
    fn free(&self, section: &str) -> u32 {
        self.real
            .get_or_init(|| LoadedSeatMap::load(&self.venue_id))
            .free(section)
    }
}
// #endregion virtual

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn protection_transmet_ou_refuse() {
        let mut admin = GuardedEventAdmin {
            real: RealEventAdmin::default(),
            role: Role::Organizer,
        };
        assert_eq!(admin.cancel("rock-25"), Ok("rock-25 annulé".into()));

        let mut staff = GuardedEventAdmin {
            real: admin.real,
            role: Role::Staff,
        };
        assert!(staff.cancel("jazz-26").is_err());
        assert_eq!(staff.real.cancelled, ["rock-25"]);
    }

    #[test]
    fn virtuel_charge_au_premier_appel_seulement() {
        let map = LazySeatMap::new("zenith");
        assert!(!map.is_loaded());
        assert_eq!(map.free("balcon"), 80);
        assert!(map.is_loaded());
    }
}
