//! Sémantiques de livraison · Billetterie : selon la place de l'accusé de réception, une panne
//! du consommateur perd un billet ou l'émet deux fois. Simulation sans réseau ni horloge.

use std::collections::VecDeque;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Message {
    /// Donné par le broker, différent à chaque envoi.
    pub id: u32,
    /// Donné par le métier, identique si on renvoie.
    pub order_id: String,
}

// #region broker
#[derive(Default)]
pub struct Broker {
    queue: VecDeque<Message>,
    sent: u32,
}

impl Broker {
    pub fn send(&mut self, order_id: &str) {
        self.sent += 1;
        self.queue.push_back(Message {
            id: self.sent,
            order_id: order_id.into(),
        });
    }

    /// Le message reste en file tant qu'il n'est pas acquitté.
    pub fn receive(&self) -> Option<Message> {
        self.queue.front().cloned()
    }

    pub fn ack(&mut self, message: &Message) {
        self.queue.retain(|m| m.id != message.id);
    }
}
// #endregion broker

// #region consumers
/// Le consommateur s'est arrêté entre ses deux étapes.
#[derive(Debug, PartialEq, Eq)]
pub struct Crash;

/// Acquitter, puis traiter : une panne entre les deux perd le message.
pub fn at_most_once(
    broker: &mut Broker,
    effect: impl FnOnce(&Message),
    between: Result<(), Crash>,
) -> Result<(), Crash> {
    if let Some(message) = broker.receive() {
        broker.ack(&message);
        between?;
        effect(&message);
    }
    Ok(())
}

/// Traiter, puis acquitter : une panne entre les deux le fait revenir.
pub fn at_least_once(
    broker: &mut Broker,
    effect: impl FnOnce(&Message),
    between: Result<(), Crash>,
) -> Result<(), Crash> {
    if let Some(message) = broker.receive() {
        effect(&message);
        between?;
        broker.ack(&message);
    }
    Ok(())
}
// #endregion consumers

// #region effects
#[derive(Default)]
pub struct Tickets {
    pub issued: Vec<String>,
}

impl Tickets {
    /// Ajoute à chaque appel : deux livraisons, deux billets.
    pub fn issue(&mut self, message: &Message) {
        self.issued.push(format!("billet {}", message.order_id));
    }

    /// Un billet par commande : la deuxième livraison ne change rien.
    pub fn issue_once(&mut self, message: &Message) {
        let ticket = format!("billet {}", message.order_id);
        if !self.issued.contains(&ticket) {
            self.issued.push(ticket);
        }
    }
}
// #endregion effects

#[cfg(test)]
mod tests {
    use super::*;

    fn setup() -> (Broker, Tickets) {
        let mut broker = Broker::default();
        broker.send("order-42");
        (broker, Tickets::default())
    }

    #[test]
    fn sans_panne_au_plus_une_fois_emet_un_billet() {
        let (mut broker, mut tickets) = setup();
        for _ in 0..2 {
            assert_eq!(
                at_most_once(&mut broker, |m| tickets.issue(m), Ok(())),
                Ok(())
            );
        }
        assert_eq!(tickets.issued, ["billet order-42"]);
    }

    #[test]
    fn sans_panne_au_moins_une_fois_emet_un_billet() {
        let (mut broker, mut tickets) = setup();
        for _ in 0..2 {
            assert_eq!(
                at_least_once(&mut broker, |m| tickets.issue(m), Ok(())),
                Ok(())
            );
        }
        assert_eq!(tickets.issued, ["billet order-42"]);
    }

    #[test]
    fn au_plus_une_fois_la_panne_perd_le_message() {
        let (mut broker, mut tickets) = setup();
        let crashed = at_most_once(&mut broker, |m| tickets.issue(m), Err(Crash));
        assert_eq!(crashed, Err(Crash));
        at_most_once(&mut broker, |m| tickets.issue(m), Ok(())).unwrap(); // redémarrage
        assert!(tickets.issued.is_empty());
    }

    #[test]
    fn au_moins_une_fois_la_panne_double_l_effet() {
        let (mut broker, mut tickets) = setup();
        let crashed = at_least_once(&mut broker, |m| tickets.issue(m), Err(Crash));
        assert_eq!(crashed, Err(Crash));
        at_least_once(&mut broker, |m| tickets.issue(m), Ok(())).unwrap(); // redémarrage
        assert_eq!(tickets.issued, ["billet order-42", "billet order-42"]);
    }

    #[test]
    fn au_moins_une_fois_avec_un_effet_idempotent_un_seul_billet() {
        let (mut broker, mut tickets) = setup();
        let crashed = at_least_once(&mut broker, |m| tickets.issue_once(m), Err(Crash));
        assert_eq!(crashed, Err(Crash));
        at_least_once(&mut broker, |m| tickets.issue_once(m), Ok(())).unwrap(); // redémarrage
        assert_eq!(tickets.issued, ["billet order-42"]);
    }

    #[test]
    fn seul_l_identifiant_metier_reconnait_un_renvoi_du_producteur() {
        let (mut broker, mut tickets) = setup();
        let first = broker.receive().unwrap();
        broker.send("order-42"); // le producteur n'a pas reçu la confirmation
        at_least_once(&mut broker, |m| tickets.issue_once(m), Ok(())).unwrap();
        assert_ne!(broker.receive().unwrap().id, first.id);
        at_least_once(&mut broker, |m| tickets.issue_once(m), Ok(())).unwrap();
        assert_eq!(tickets.issued, ["billet order-42"]);
    }
}
