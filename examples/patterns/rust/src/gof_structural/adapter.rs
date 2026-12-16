//! Adapter · Billetterie : brancher un SDK de paiement existant derrière NOTRE interface.
//! Le SDK (fictif) parle en euros sous forme de texte et renvoie des codes maison.

/// L'interface cible, dans les termes de l'application.
#[derive(Debug, PartialEq)]
pub enum ChargeResult {
    Paid { reference: String },
    Declined { reason: String },
}

pub trait PaymentGateway {
    fn charge(&self, order_id: &str, amount_cents: u64) -> ChargeResult;
}

/// Le SDK existant (une autre crate, dans la vraie vie).
pub struct LegacyPayClient;
pub struct LegacyResponse {
    pub code: u32,
    pub txn: Option<String>,
}

impl LegacyPayClient {
    pub fn make_payment(&self, amount_euros: &str, reference: &str) -> LegacyResponse {
        let euros: f64 = amount_euros.parse().unwrap_or(0.0);
        if euros > 1000.0 {
            LegacyResponse {
                code: 51,
                txn: None,
            }
        } else {
            LegacyResponse {
                code: 0,
                txn: Some(format!("TX-{reference}")),
            }
        }
    }
}

// #region adapter
/// L'adaptateur : une struct qui enveloppe le SDK et implémente notre trait.
pub struct LegacyPayAdapter(pub LegacyPayClient);

impl PaymentGateway for LegacyPayAdapter {
    fn charge(&self, order_id: &str, amount_cents: u64) -> ChargeResult {
        let euros = format!("{}.{:02}", amount_cents / 100, amount_cents % 100); // 9000 → "90.00"
        let response = self.0.make_payment(&euros, order_id);
        match (response.code, response.txn) {
            (0, Some(reference)) => ChargeResult::Paid { reference },
            (51, _) => declined("plafond dépassé"),
            (54, _) => declined("carte expirée"),
            (code, _) => declined(&format!("code {code}")),
        }
    }
}

fn declined(reason: &str) -> ChargeResult {
    ChargeResult::Declined {
        reason: reason.into(),
    }
}

// Notre trait étant local, on pourrait aussi écrire directement
// `impl PaymentGateway for LegacyPayClient` : la règle d'orphelin l'autorise.
// Le wrapper reste utile pour porter un état ou une configuration propres à l'adaptation.
// #endregion adapter

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn traduit_centimes_et_codes() {
        let gateway = LegacyPayAdapter(LegacyPayClient);
        assert_eq!(
            gateway.charge("o-42", 9000),
            ChargeResult::Paid {
                reference: "TX-o-42".into()
            }
        );
        assert_eq!(gateway.charge("o-43", 150_000), declined("plafond dépassé"));
    }
}
