// Généré depuis la fiche patterns/ddd/domain-service (bloc « quote_stay.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use super::value_object::StayPeriod;

#[derive(Debug, Clone, Copy)]
pub enum LoyaltyTier {
    Standard,
    Silver,
    Gold,
}

impl LoyaltyTier {
    fn discount_pct(self) -> u64 {
        match self {
            LoyaltyTier::Standard => 0,
            LoyaltyTier::Silver => 5,
            LoyaltyTier::Gold => 10,
        }
    }
}

pub trait RatePlan {
    fn total_for(&self, stay: &StayPeriod) -> u64;
}

#[derive(Debug, PartialEq)]
pub struct Quote {
    pub subtotal_cents: u64,
    pub discount_cents: u64,
    pub tax_cents: u64,
}

pub fn quote_stay(
    stay: &StayPeriod,
    plan: &impl RatePlan,
    tier: LoyaltyTier,
    tourist_tax_cents_per_adult_night: u64,
    adults: u64,
) -> Quote {
    let subtotal_cents = plan.total_for(stay);
    let discount_cents = subtotal_cents * tier.discount_pct() / 100;
    let nights = stay.nights() as u64;
    let tax_cents = tourist_tax_cents_per_adult_night * adults * nights;
    Quote {
        subtotal_cents,
        discount_cents,
        tax_cents,
    }
}
