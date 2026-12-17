//! DRY · Billetterie : une règle écrite deux fois sans se ressembler (frais de service),
//! puis deux règles qui se ressemblent sans être la même (remboursement et échange).

// #region duplicated
/// Panier : 5 % de frais, arrondis billet par billet.
pub fn cart_fees(prices: &[u64]) -> u64 {
    prices
        .iter()
        .map(|&cents| (cents as f64 * 0.05).round() as u64)
        .sum()
}

/// Facture, écrite par quelqu'un d'autre : un vingtième du total.
pub fn invoice_fees(prices: &[u64]) -> u64 {
    (prices.iter().sum::<u64>() as f64 / 20.0).round() as u64
}
// #endregion duplicated

// #region single
/// La seule définition des frais : le taux, l'assiette ET l'arrondi.
pub fn service_fees(prices: &[u64]) -> u64 {
    (prices.iter().sum::<u64>() * 5 + 50) / 100 // au centime le plus proche
}

#[derive(Debug, PartialEq)]
pub struct Invoice {
    pub subtotal: u64,
    pub fees: u64,
}

impl Invoice {
    pub fn of(prices: &[u64]) -> Self {
        Self {
            subtotal: prices.iter().sum(),
            fees: service_fees(prices),
        }
    }

    pub fn total(&self) -> u64 {
        self.subtotal + self.fees
    }
}

pub fn cart_total(prices: &[u64]) -> u64 {
    Invoice::of(prices).total()
}
// #endregion single

#[derive(Clone, Copy, PartialEq)]
pub enum Change {
    Refund,
    Exchange,
}

// #region flags
/// Deux règles réunies parce qu'elles disaient toutes deux « 14 jours avant ».
pub fn can_change(
    kind: Change,
    days_before: u32,
    event_cancelled: bool, // ne sert qu'au remboursement
    is_member: bool,       // ne sert qu'à l'échange
) -> bool {
    if kind == Change::Refund && event_cancelled {
        return true;
    }
    let deadline = if kind == Change::Exchange && is_member {
        2
    } else {
        14
    };
    days_before >= deadline
}
// #endregion flags

// #region inlined
pub fn can_refund(days_before: u32, event_cancelled: bool) -> bool {
    event_cancelled || days_before >= 14
}

pub fn can_exchange(days_before: u32, is_member: bool) -> bool {
    days_before >= if is_member { 2 } else { 14 }
}
// #endregion inlined

#[cfg(test)]
mod tests {
    use super::*;

    const PRICES: [u64; 3] = [333, 333, 333];

    #[test]
    fn le_panier_et_la_facture_ne_trouvent_pas_les_memes_frais() {
        assert_eq!(cart_fees(&PRICES), 51);
        assert_eq!(invoice_fees(&PRICES), 50);
    }

    #[test]
    fn avec_une_seule_definition_ils_sont_toujours_d_accord() {
        let invoice = Invoice::of(&PRICES);
        assert_eq!((invoice.subtotal, invoice.fees), (999, 50));
        assert_eq!(cart_total(&PRICES), invoice.total());
        assert_eq!(invoice.total(), 1049);
    }

    #[test]
    fn les_deux_fonctions_repondent_comme_l_ancienne() {
        for days in 0..=20 {
            for cancelled in [true, false] {
                for member in [true, false] {
                    assert_eq!(
                        can_refund(days, cancelled),
                        can_change(Change::Refund, days, cancelled, member)
                    );
                    assert_eq!(
                        can_exchange(days, member),
                        can_change(Change::Exchange, days, cancelled, member)
                    );
                }
            }
        }
    }
}
