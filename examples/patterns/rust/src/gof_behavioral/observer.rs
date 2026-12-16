//! Observer · Billetterie : quand le stock change, les abonnés sont prévenus.
//! Deux formes en Rust : des closures (comme ailleurs) ou des canaux (plus idiomatique).

use std::sync::mpsc::{Receiver, Sender, channel};

#[derive(Clone, Debug, PartialEq)]
pub struct StockChange {
    pub event_id: String,
    pub available: u32,
}

// #region subject
pub type SubscriptionId = usize;
type Listener = Box<dyn FnMut(&StockChange)>;

/// Le sujet : il garde des closures et les appelle à chaque changement.
pub struct EventStock {
    event_id: String,
    available: u32,
    listeners: Vec<(SubscriptionId, Listener)>,
    next_id: SubscriptionId,
}

impl EventStock {
    pub fn new(event_id: &str, available: u32) -> Self {
        Self {
            event_id: event_id.into(),
            available,
            listeners: Vec::new(),
            next_id: 0,
        }
    }

    /// Renvoie un identifiant pour se désabonner plus tard.
    pub fn subscribe(&mut self, listener: impl FnMut(&StockChange) + 'static) -> SubscriptionId {
        self.next_id += 1;
        self.listeners.push((self.next_id, Box::new(listener)));
        self.next_id
    }

    pub fn unsubscribe(&mut self, id: SubscriptionId) {
        self.listeners.retain(|(other, _)| *other != id);
    }

    pub fn sell(&mut self, quantity: u32) -> Result<(), &'static str> {
        self.available = self
            .available
            .checked_sub(quantity)
            .ok_or("stock insuffisant")?;
        self.notify();
        Ok(())
    }

    pub fn release(&mut self, quantity: u32) {
        self.available += quantity;
        self.notify();
    }

    fn notify(&mut self) {
        let change = StockChange {
            event_id: self.event_id.clone(),
            available: self.available,
        };
        for (_, listener) in &mut self.listeners {
            listener(&change);
        }
    }
}
// #endregion subject

// #region channel
/// Variante par canaux : chaque abonné garde son `Receiver` et lit quand il veut.
/// Se désabonner = laisser tomber le `Receiver` ; le sujet nettoie les canaux fermés.
#[derive(Default)]
pub struct StockFeed {
    subscribers: Vec<Sender<StockChange>>,
}

impl StockFeed {
    pub fn subscribe(&mut self) -> Receiver<StockChange> {
        let (sender, receiver) = channel();
        self.subscribers.push(sender);
        receiver
    }

    pub fn publish(&mut self, change: &StockChange) {
        self.subscribers
            .retain(|sender| sender.send(change.clone()).is_ok());
    }

    pub fn subscriber_count(&self) -> usize {
        self.subscribers.len()
    }
}
// #endregion channel

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;
    use std::rc::Rc;

    #[test]
    fn chaque_abonne_reagit() {
        let mut stock = EventStock::new("rock-25", 2);
        // Un observateur avec un état partagé : en Rust, cela se paie en Rc<RefCell<…>>.
        let sold_out = Rc::new(RefCell::new(false));
        let badge = Rc::clone(&sold_out);
        stock.subscribe(move |change| *badge.borrow_mut() = change.available == 0);

        stock.sell(2).unwrap();
        assert!(*sold_out.borrow());
        stock.release(1);
        assert!(!*sold_out.borrow());
    }

    #[test]
    fn apres_desabonnement_plus_de_notification() {
        let mut stock = EventStock::new("jazz-26", 5);
        let seen = Rc::new(RefCell::new(Vec::new()));
        let log = Rc::clone(&seen);
        let id = stock.subscribe(move |change| log.borrow_mut().push(change.available));
        stock.sell(1).unwrap();
        stock.unsubscribe(id);
        stock.sell(1).unwrap();
        assert_eq!(*seen.borrow(), [4]);
    }

    #[test]
    fn canaux_le_desabonnement_est_un_drop() {
        let mut feed = StockFeed::default();
        let waitlist = feed.subscribe();
        let dashboard = feed.subscribe();
        let change = StockChange {
            event_id: "rock-25".into(),
            available: 3,
        };
        feed.publish(&change);
        assert_eq!(waitlist.recv().unwrap(), change);

        drop(dashboard);
        feed.publish(&change);
        assert_eq!(feed.subscriber_count(), 1);
    }
}
