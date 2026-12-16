//! Decorator · Billetterie : journal et nouvelles tentatives autour d'une passerelle de paiement.
//! Chaque décorateur implémente le MÊME trait que ce qu'il enveloppe.

#[derive(Debug, PartialEq)]
pub enum PaymentError {
    /// Vaut la peine de réessayer (délai dépassé, 503…).
    Transient(String),
    Fatal(String),
}

pub trait PaymentGateway {
    fn charge(&mut self, order_id: &str, amount_cents: u64) -> Result<String, PaymentError>;
}

/// Faux prestataire : échoue `failures` fois, puis réussit.
pub struct FlakyGateway {
    pub failures: u32,
}

impl PaymentGateway for FlakyGateway {
    fn charge(&mut self, order_id: &str, _amount_cents: u64) -> Result<String, PaymentError> {
        if self.failures > 0 {
            self.failures -= 1;
            return Err(PaymentError::Transient("timeout".into()));
        }
        Ok(format!("TX-{order_id}"))
    }
}

// #region decorator
/// Décorateur 1 : trace chaque appel, puis délègue.
pub struct Logging<G> {
    pub inner: G,
    pub log: Vec<String>,
}

impl<G: PaymentGateway> PaymentGateway for Logging<G> {
    fn charge(&mut self, order_id: &str, amount_cents: u64) -> Result<String, PaymentError> {
        self.log.push(format!("→ {order_id} {amount_cents}"));
        let result = self.inner.charge(order_id, amount_cents);
        match &result {
            Ok(reference) => self.log.push(format!("← {reference}")),
            Err(error) => self.log.push(format!("✗ {error:?}")),
        }
        result
    }
}

/// Décorateur 2 : réessaie sur erreur transitoire, puis délègue.
pub struct Retrying<G> {
    pub inner: G,
    pub attempts: u32,
}

impl<G: PaymentGateway> PaymentGateway for Retrying<G> {
    fn charge(&mut self, order_id: &str, amount_cents: u64) -> Result<String, PaymentError> {
        let mut attempt = 1;
        loop {
            match self.inner.charge(order_id, amount_cents) {
                Err(PaymentError::Transient(_)) if attempt < self.attempts => attempt += 1,
                other => return other,
            }
        }
    }
}
// #endregion decorator

// #region stack
/// On empile à l'assemblage. Le type concret est `Logging<Retrying<G>>` :
/// la pile est connue à la compilation, sans allocation ni appel dynamique.
pub fn build_gateway<G: PaymentGateway>(provider: G) -> Logging<Retrying<G>> {
    Logging {
        inner: Retrying {
            inner: provider,
            attempts: 3,
        },
        log: Vec::new(),
    }
}
// #endregion stack

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reessaie_de_facon_transparente() {
        let mut gateway = build_gateway(FlakyGateway { failures: 2 });
        assert_eq!(gateway.charge("o-42", 9000), Ok("TX-o-42".into()));
        assert_eq!(gateway.log, ["→ o-42 9000", "← TX-o-42"]);
    }

    #[test]
    fn l_ordre_d_empilement_change_le_comportement() {
        let mut gateway = Retrying {
            inner: Logging {
                inner: FlakyGateway { failures: 2 },
                log: Vec::new(),
            },
            attempts: 3,
        };
        gateway.charge("o-42", 9000).unwrap();
        assert_eq!(gateway.inner.log.len(), 6);
    }

    #[test]
    fn abandonne_apres_les_tentatives_prevues() {
        let mut gateway = Retrying {
            inner: FlakyGateway { failures: 5 },
            attempts: 3,
        };
        assert!(matches!(
            gateway.charge("o-1", 100),
            Err(PaymentError::Transient(_))
        ));
    }
}
