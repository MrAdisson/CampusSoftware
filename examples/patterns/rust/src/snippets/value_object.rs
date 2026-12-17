// Généré depuis la fiche patterns/ddd/value-object (bloc « stay_period.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use chrono::{Days, NaiveDate};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct StayPeriod {
    check_in: NaiveDate, // champs privés : on passe par `new`
    check_out: NaiveDate,
}

impl StayPeriod {
    pub fn new(check_in: NaiveDate, check_out: NaiveDate) -> Result<Self, String> {
        if check_out <= check_in {
            return Err(format!("séjour vide : {check_in} → {check_out}"));
        }
        Ok(Self {
            check_in,
            check_out,
        })
    }

    pub fn check_in(&self) -> NaiveDate {
        self.check_in
    }

    pub fn check_out(&self) -> NaiveDate {
        self.check_out
    }

    pub fn nights(&self) -> i64 {
        (self.check_out - self.check_in).num_days()
    }

    pub fn overlaps(&self, other: &StayPeriod) -> bool {
        self.check_in < other.check_out && other.check_in < self.check_out
    }

    pub fn extended_by(&self, nights: u64) -> Option<StayPeriod> {
        let check_out = self.check_out.checked_add_days(Days::new(nights))?;
        Some(StayPeriod { check_out, ..*self })
    }
}
