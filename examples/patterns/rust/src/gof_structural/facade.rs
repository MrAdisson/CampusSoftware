//! Facade · Billetterie : une opération `buy` devant quatre sous-systèmes
//! (stock, paiement, émission des billets, e-mail).

// Les sous-systèmes (simplifiés ici).
pub struct Inventory {
    pub seats_left: u32,
    pub unit_price_cents: u64,
}

impl Inventory {
    pub fn hold(&mut self, quantity: u32) -> bool {
        if quantity > self.seats_left {
            return false;
        }
        self.seats_left -= quantity;
        true
    }

    pub fn release(&mut self, quantity: u32) {
        self.seats_left += quantity;
    }
}

pub struct Payments {
    pub limit_cents: u64,
}

impl Payments {
    /// Une référence, ou `None` si refusé.
    pub fn charge(&self, amount_cents: u64) -> Option<String> {
        (amount_cents <= self.limit_cents).then(|| format!("TX-{amount_cents}"))
    }
}

#[derive(Default)]
pub struct Tickets {
    issued: u32,
}

impl Tickets {
    pub fn issue(&mut self, event_id: &str, quantity: u32) -> Vec<String> {
        (0..quantity)
            .map(|_| {
                self.issued += 1;
                format!("{event_id}-{}", self.issued)
            })
            .collect()
    }
}

#[derive(Default)]
pub struct Mailer {
    pub sent: Vec<String>,
}

impl Mailer {
    pub fn send(&mut self, to: &str, body: &str) {
        self.sent.push(format!("{to} : {body}"));
    }
}

// #region facade
#[derive(Debug, PartialEq)]
pub enum Purchase {
    Done(Vec<String>),
    Failed(&'static str),
}

/// La façade possède les sous-systèmes ; ses champs restent publics pour qui en a besoin.
pub struct Checkout {
    pub inventory: Inventory,
    pub payments: Payments,
    pub tickets: Tickets,
    pub mailer: Mailer,
}

impl Checkout {
    /// Une opération : l'ordre des étapes et la remise en stock en cas d'échec.
    pub fn buy(&mut self, event_id: &str, quantity: u32, email: &str) -> Purchase {
        if !self.inventory.hold(quantity) {
            return Purchase::Failed("complet");
        }

        let amount = u64::from(quantity) * self.inventory.unit_price_cents;
        if self.payments.charge(amount).is_none() {
            self.inventory.release(quantity); // ne pas garder des places non payées
            return Purchase::Failed("paiement refusé");
        }

        let codes = self.tickets.issue(event_id, quantity);
        self.mailer
            .send(email, &format!("Vos billets : {}", codes.join(", ")));
        Purchase::Done(codes)
    }
}
// #endregion facade

#[cfg(test)]
mod tests {
    use super::*;

    fn checkout(seats: u32, limit_cents: u64) -> Checkout {
        Checkout {
            inventory: Inventory {
                seats_left: seats,
                unit_price_cents: 4500,
            },
            payments: Payments { limit_cents },
            tickets: Tickets::default(),
            mailer: Mailer::default(),
        }
    }

    #[test]
    fn une_seule_operation_pour_tout_le_parcours() {
        let mut c = checkout(10, 50_000);
        assert_eq!(
            c.buy("rock-25", 2, "ana@example.com"),
            Purchase::Done(vec!["rock-25-1".into(), "rock-25-2".into()])
        );
        assert_eq!(c.inventory.seats_left, 8);
        assert_eq!(c.mailer.sent.len(), 1);
    }

    #[test]
    fn refuse_quand_c_est_complet() {
        let mut c = checkout(1, 50_000);
        assert_eq!(
            c.buy("rock-25", 2, "ana@example.com"),
            Purchase::Failed("complet")
        );
    }

    #[test]
    fn remet_les_places_en_stock_si_paiement_refuse() {
        let mut c = checkout(10, 5000);
        assert_eq!(
            c.buy("rock-25", 3, "ana@example.com"),
            Purchase::Failed("paiement refusé")
        );
        assert_eq!(c.inventory.seats_left, 10);
        assert!(c.mailer.sent.is_empty());
    }
}
