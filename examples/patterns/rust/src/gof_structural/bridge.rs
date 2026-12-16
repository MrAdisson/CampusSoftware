//! Bridge · Billetterie : types de notification × canaux d'envoi.
//! Deux hiérarchies séparées, reliées par une référence : 2 + 2 types au lieu de 2 × 2.

// #region implementation
/// Côté « implémentation » : ce qu'un canal sait faire, en primitives simples.
pub trait Channel {
    fn max_length(&self) -> usize;
    fn deliver(&self, to: &str, text: &str) -> String;
}

pub struct EmailChannel;
pub struct SmsChannel;

impl Channel for EmailChannel {
    fn max_length(&self) -> usize {
        10_000
    }
    fn deliver(&self, to: &str, text: &str) -> String {
        format!("email → {to} : {text}")
    }
}

impl Channel for SmsChannel {
    fn max_length(&self) -> usize {
        40
    }
    fn deliver(&self, to: &str, text: &str) -> String {
        format!("sms → {to} : {text}")
    }
}
// #endregion implementation

// #region abstraction
/// Côté « abstraction » : `send` est écrit une fois, en méthode par défaut du trait.
pub trait Notification {
    fn channel(&self) -> &dyn Channel;
    fn render(&self) -> String;

    fn send(&self, to: &str) -> String {
        let (text, max) = (self.render(), self.channel().max_length());
        // On compte des caractères, pas des octets : une chaîne Rust est en UTF-8.
        let fitted = if text.chars().count() <= max {
            text
        } else {
            text.chars().take(max - 1).chain(['…']).collect()
        };
        self.channel().deliver(to, &fitted)
    }
}

pub struct OrderConfirmation<C: Channel> {
    pub channel: C,
    pub order_id: String,
    pub tickets: u32,
}

impl<C: Channel> Notification for OrderConfirmation<C> {
    fn channel(&self) -> &dyn Channel {
        &self.channel
    }
    fn render(&self) -> String {
        format!(
            "Commande {} confirmée : {} billet(s). Présentez le QR code à l'entrée.",
            self.order_id, self.tickets
        )
    }
}

pub struct EventReminder<C: Channel> {
    pub channel: C,
    pub event_name: String,
    pub hours_before: u32,
}

impl<C: Channel> Notification for EventReminder<C> {
    fn channel(&self) -> &dyn Channel {
        &self.channel
    }
    fn render(&self) -> String {
        format!("{} commence dans {} h.", self.event_name, self.hours_before)
    }
}
// #endregion abstraction

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn toute_notification_passe_par_tout_canal() {
        let reminder = EventReminder {
            channel: SmsChannel,
            event_name: "Jazz au parc".into(),
            hours_before: 2,
        };
        assert_eq!(
            reminder.send("+33600"),
            "sms → +33600 : Jazz au parc commence dans 2 h."
        );
        let email = OrderConfirmation {
            channel: EmailChannel,
            order_id: "o-42".into(),
            tickets: 2,
        };
        assert!(email.send("ana@example.com").contains("QR code"));
    }

    #[test]
    fn l_abstraction_s_appuie_sur_les_primitives_du_canal() {
        let sms = OrderConfirmation {
            channel: SmsChannel,
            order_id: "o-42".into(),
            tickets: 2,
        }
        .send("+33600");
        let text = sms.trim_start_matches("sms → +33600 : ");
        assert_eq!(text.chars().count(), 40);
        assert!(text.ends_with('…'));
    }
}
