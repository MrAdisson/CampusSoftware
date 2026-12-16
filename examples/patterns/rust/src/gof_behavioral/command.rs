//! Command · Billetterie : chaque action sur le panier devient une valeur (exécuter + annuler).
//! En Rust, la commande reçoit le panier à l'exécution au lieu de le garder :
//! l'historique ne peut pas détenir plusieurs `&mut Cart` en même temps.

use std::collections::BTreeMap;

/// Le récepteur : l'objet métier sur lequel les commandes agissent.
#[derive(Default, Debug, PartialEq)]
pub struct Cart {
    pub lines: BTreeMap<String, u32>,
    pub discount_percent: u8,
}

impl Cart {
    pub fn add(&mut self, event_id: &str, quantity: u32) {
        *self.lines.entry(event_id.into()).or_default() += quantity;
    }

    pub fn remove(&mut self, event_id: &str, quantity: u32) {
        if let Some(q) = self.lines.get_mut(event_id) {
            *q = q.saturating_sub(quantity);
            if *q == 0 {
                self.lines.remove(event_id);
            }
        }
    }
}

// #region command
pub trait Command {
    fn label(&self) -> String;
    fn execute(&mut self, cart: &mut Cart);
    fn undo(&mut self, cart: &mut Cart);
}

pub struct AddTickets {
    pub event_id: String,
    pub quantity: u32,
}

impl Command for AddTickets {
    fn label(&self) -> String {
        format!("ajouter {} × {}", self.quantity, self.event_id)
    }
    fn execute(&mut self, cart: &mut Cart) {
        cart.add(&self.event_id, self.quantity);
    }
    fn undo(&mut self, cart: &mut Cart) {
        cart.remove(&self.event_id, self.quantity);
    }
}

pub struct ApplyPromo {
    pub percent: u8,
    previous: u8, // l'état nécessaire pour annuler, gardé par la commande
}

impl ApplyPromo {
    pub fn new(percent: u8) -> Self {
        Self {
            percent,
            previous: 0,
        }
    }
}

impl Command for ApplyPromo {
    fn label(&self) -> String {
        format!("promo {} %", self.percent)
    }
    fn execute(&mut self, cart: &mut Cart) {
        self.previous = cart.discount_percent;
        cart.discount_percent = self.percent;
    }
    fn undo(&mut self, cart: &mut Cart) {
        cart.discount_percent = self.previous;
    }
}
// #endregion command

// #region invoker
/// L'invocateur : il possède le panier et l'historique des commandes.
#[derive(Default)]
pub struct History {
    pub cart: Cart,
    done: Vec<Box<dyn Command>>,
}

impl History {
    pub fn run(&mut self, mut command: Box<dyn Command>) {
        command.execute(&mut self.cart);
        self.done.push(command);
    }

    pub fn undo(&mut self) -> Option<String> {
        let mut command = self.done.pop()?;
        command.undo(&mut self.cart);
        Some(command.label())
    }

    pub fn labels(&self) -> Vec<String> {
        self.done.iter().map(|c| c.label()).collect()
    }
}
// #endregion invoker

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn execute_puis_annule_dans_l_ordre_inverse() {
        let mut history = History::default();
        history.run(Box::new(AddTickets {
            event_id: "rock-25".into(),
            quantity: 2,
        }));
        history.run(Box::new(ApplyPromo::new(10)));
        assert_eq!(history.labels(), ["ajouter 2 × rock-25", "promo 10 %"]);

        assert_eq!(history.undo().as_deref(), Some("promo 10 %"));
        assert_eq!(history.cart.discount_percent, 0);
        assert_eq!(history.undo().as_deref(), Some("ajouter 2 × rock-25"));
        assert!(history.cart.lines.is_empty());
        assert_eq!(history.undo(), None);
    }

    #[test]
    fn une_commande_garde_l_etat_necessaire_a_son_annulation() {
        let mut history = History::default();
        history.run(Box::new(ApplyPromo::new(10)));
        history.run(Box::new(ApplyPromo::new(25)));
        history.undo();
        assert_eq!(history.cart.discount_percent, 10);
    }
}
