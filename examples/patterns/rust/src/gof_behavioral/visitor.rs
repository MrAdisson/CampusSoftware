//! Visitor · Billetterie : des opérations sur des lignes de commande de plusieurs types.
//! Billet, produit, don, frais : on ajoute la taxe, le reçu ou l'export sans modifier ces types.
//! Les taux de taxe sont FICTIFS : ils ne correspondent à aucune règle fiscale.
//!
//! Un `match` qui oublie une variante ne compile pas :
//!
//! ```compile_fail,E0004
//! use campus_patterns::gof_behavioral::visitor::OrderLine;
//!
//! fn account(line: &OrderLine) -> &'static str {
//!     match line {
//!         OrderLine::Ticket(_) => "billetterie",
//!         OrderLine::Merch(_) => "boutique",
//!         OrderLine::Donation(_) => "dons",
//!     }
//! }
//! ```

const TICKET_PERCENT: u64 = 4;
const MERCH_PERCENT: u64 = 8;
const FEE_PERCENT: u64 = 12;

/// Montants en centimes, arrondis au centime inférieur.
fn tax_of(amount: u64, percent: u64) -> u64 {
    amount * percent / 100
}

// #region elements
pub struct Ticket {
    pub event: String,
    pub amount: u64,
}
pub struct Merch {
    pub product: String,
    pub amount: u64,
}
pub struct Donation {
    pub amount: u64,
}
pub struct Fee {
    pub amount: u64,
}

pub enum OrderLine {
    Ticket(Ticket),
    Merch(Merch),
    Donation(Donation),
    Fee(Fee),
}
// #endregion elements

// #region modern
/// Une opération = une fonction. Pas de bras `_` : une variante oubliée ne compile pas.
pub fn tax(line: &OrderLine) -> u64 {
    match line {
        OrderLine::Ticket(t) => tax_of(t.amount, TICKET_PERCENT),
        OrderLine::Merch(m) => tax_of(m.amount, MERCH_PERCENT),
        OrderLine::Donation(_) => 0, // un don n'est pas taxé (règle fictive)
        OrderLine::Fee(f) => tax_of(f.amount, FEE_PERCENT),
    }
}

/// Une opération de plus : le compte où ranger la ligne à l'export.
pub fn account(line: &OrderLine) -> &'static str {
    match line {
        OrderLine::Ticket(_) => "billetterie",
        OrderLine::Merch(_) => "boutique",
        OrderLine::Donation(_) => "dons",
        OrderLine::Fee(_) => "services",
    }
}
// #endregion modern

// #region visitors
/// Les méthodes ont un corps vide par défaut : un visiteur n'écrit que celles qui l'intéressent.
pub trait LineVisitor {
    fn visit_ticket(&mut self, _line: &Ticket) {}
    fn visit_merch(&mut self, _line: &Merch) {}
    fn visit_donation(&mut self, _line: &Donation) {}
    fn visit_fee(&mut self, _line: &Fee) {}
}

/// Le parcours, écrit une fois. Le `match` remplace `accept`.
pub fn walk_order(visitor: &mut impl LineVisitor, lines: &[OrderLine]) {
    for line in lines {
        match line {
            OrderLine::Ticket(t) => visitor.visit_ticket(t),
            OrderLine::Merch(m) => visitor.visit_merch(m),
            OrderLine::Donation(d) => visitor.visit_donation(d),
            OrderLine::Fee(f) => visitor.visit_fee(f),
        }
    }
}

/// Le visiteur garde un état pendant le parcours, ici les lignes du reçu.
#[derive(Default)]
pub struct Receipt {
    pub lines: Vec<String>,
}

impl LineVisitor for Receipt {
    fn visit_ticket(&mut self, line: &Ticket) {
        self.lines.push(format!("Billet {}", line.event));
    }
    fn visit_merch(&mut self, line: &Merch) {
        self.lines.push(format!("Boutique : {}", line.product));
    }
    fn visit_donation(&mut self, _line: &Donation) {
        self.lines.push("Don, merci !".into());
    }
    fn visit_fee(&mut self, _line: &Fee) {
        self.lines.push("Frais de service".into());
    }
}
// #endregion visitors

#[cfg(test)]
mod tests {
    use super::*;

    fn order() -> Vec<OrderLine> {
        vec![
            OrderLine::Ticket(Ticket {
                event: "rock-25".into(),
                amount: 8000,
            }),
            OrderLine::Merch(Merch {
                product: "T-shirt".into(),
                amount: 2500,
            }),
            OrderLine::Donation(Donation { amount: 500 }),
            OrderLine::Fee(Fee { amount: 150 }),
        ]
    }

    #[test]
    fn chaque_ligne_est_traitee_selon_son_type() {
        let taxes: Vec<u64> = order().iter().map(tax).collect();
        assert_eq!(taxes, [320, 200, 0, 18]);
        assert_eq!(taxes.iter().sum::<u64>(), 538);
    }

    #[test]
    fn une_autre_operation_est_une_autre_fonction() {
        let accounts: Vec<_> = order().iter().map(account).collect();
        assert_eq!(accounts, ["billetterie", "boutique", "dons", "services"]);
    }

    #[test]
    fn le_visiteur_accumule_un_etat_pendant_le_parcours() {
        let mut receipt = Receipt::default();
        walk_order(&mut receipt, &order());
        assert_eq!(
            receipt.lines,
            [
                "Billet rock-25",
                "Boutique : T-shirt",
                "Don, merci !",
                "Frais de service"
            ]
        );
    }

    #[test]
    fn un_visiteur_n_ecrit_que_les_methodes_utiles() {
        #[derive(Default)]
        struct DonationTotal(u64);
        impl LineVisitor for DonationTotal {
            fn visit_donation(&mut self, line: &Donation) {
                self.0 += line.amount;
            }
        }
        let mut donations = DonationTotal::default();
        walk_order(&mut donations, &order());
        assert_eq!(donations.0, 500);
    }
}
