//! Strategy · Billetterie : calculer le total d'une réservation selon un tarif.
//! Les montants sont en centimes (u64) pour éviter les erreurs d'arrondi.

// #region strategy
/// La stratégie : un trait.
pub trait Pricing {
    fn total(&self, unit_price: u64, quantity: u64) -> u64;
}

pub struct Standard;
impl Pricing for Standard {
    fn total(&self, unit_price: u64, quantity: u64) -> u64 {
        unit_price * quantity
    }
}

pub struct EarlyBird;
impl Pricing for EarlyBird {
    fn total(&self, unit_price: u64, quantity: u64) -> u64 {
        unit_price * quantity * 80 / 100
    }
}

/// Stratégie paramétrée : une struct porte ses paramètres.
pub struct Group {
    pub min_size: u64,
    pub discount_percent: u64,
}
impl Pricing for Group {
    fn total(&self, unit_price: u64, quantity: u64) -> u64 {
        let gross = unit_price * quantity;
        if quantity >= self.min_size {
            gross * (100 - self.discount_percent) / 100
        } else {
            gross
        }
    }
}

/// Contexte générique : dispatch STATIQUE, résolu à la compilation, coût nul.
pub struct Checkout<P: Pricing> {
    pricing: P,
}
impl<P: Pricing> Checkout<P> {
    pub fn new(pricing: P) -> Self {
        Self { pricing }
    }
    pub fn total(&self, unit_price: u64, quantity: u64) -> u64 {
        self.pricing.total(unit_price, quantity)
    }
}
// #endregion strategy

// #region dynamic
/// Si la stratégie change à l'exécution (config, fin de prévente…) :
/// dispatch DYNAMIQUE avec un trait object `Box<dyn Pricing>`.
pub struct DynCheckout {
    pricing: Box<dyn Pricing>,
}
impl DynCheckout {
    pub fn new(pricing: Box<dyn Pricing>) -> Self {
        Self { pricing }
    }
    pub fn switch_to(&mut self, pricing: Box<dyn Pricing>) {
        self.pricing = pricing;
    }
    pub fn total(&self, unit_price: u64, quantity: u64) -> u64 {
        self.pricing.total(unit_price, quantity)
    }
}
// #endregion dynamic

// #region closure
/// Forme la plus légère : une closure. Tout `Fn(u64, u64) -> u64` est une stratégie.
impl<F: Fn(u64, u64) -> u64> Pricing for F {
    fn total(&self, unit_price: u64, quantity: u64) -> u64 {
        self(unit_price, quantity)
    }
}
// Usage : Checkout::new(|p, q| p.saturating_sub(500) * q)
// #endregion closure

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn strategies_interchangeables() {
        assert_eq!(Checkout::new(Standard).total(5000, 3), 15000);
        assert_eq!(Checkout::new(EarlyBird).total(5000, 3), 12000);
        let group = Group {
            min_size: 10,
            discount_percent: 10,
        };
        assert_eq!(Checkout::new(group).total(5000, 12), 54000);
    }

    #[test]
    fn nouveau_tarif_sans_modifier_checkout() {
        // Tarif étudiant : une closure suffit, Checkout ne change pas.
        let student = |p: u64, q: u64| p.saturating_sub(500) * q;
        assert_eq!(Checkout::new(student).total(5000, 2), 9000);
    }

    #[test]
    fn changer_de_strategie_a_l_execution() {
        let mut checkout = DynCheckout::new(Box::new(EarlyBird));
        assert_eq!(checkout.total(5000, 1), 4000);
        checkout.switch_to(Box::new(Standard)); // fin de la prévente
        assert_eq!(checkout.total(5000, 1), 5000);
    }
}
