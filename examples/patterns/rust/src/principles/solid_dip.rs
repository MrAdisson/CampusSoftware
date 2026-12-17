//! Inversion des dépendances · Billetterie : rappeler un événement la veille.
//! Deux modules : la règle métier, et le détail qui dépend d'elle.

// #region policy
/// La règle métier. Aucun `use` : elle ne connaît aucun moyen d'envoi.
pub mod reminders {
    pub struct Booking {
        pub email: String,
        pub event: String,
        pub days_left: u32,
    }

    /// Déclaré ici, par celui qui en a besoin, et avec ses mots.
    pub trait ReminderSender {
        fn remind(&mut self, booking: &Booking);
    }

    /// La règle : un rappel, la veille.
    pub fn send_reminders(bookings: &[Booking], sender: &mut impl ReminderSender) {
        for booking in bookings.iter().filter(|b| b.days_left == 1) {
            sender.remind(booking);
        }
    }
}
// #endregion policy

/// Tient lieu de bibliothèque d'envoi : garde les messages au lieu de les envoyer.
pub mod smtp_client {
    #[derive(Debug, PartialEq, Eq)]
    pub struct Mail {
        pub to: String,
        pub subject: String,
        pub html: String,
    }

    #[derive(Default)]
    pub struct SmtpClient {
        pub sent: Vec<Mail>,
    }

    impl SmtpClient {
        pub fn send(&mut self, to: &str, subject: &str, html: &str) {
            self.sent.push(Mail {
                to: to.into(),
                subject: subject.into(),
                html: html.into(),
            });
        }
    }
}

// #region detail
pub mod smtp_reminders {
    use super::reminders::{Booking, ReminderSender}; // le détail connaît la règle
    use super::smtp_client::SmtpClient;

    pub struct SmtpReminders<'a> {
        pub smtp: &'a mut SmtpClient,
    }

    impl ReminderSender for SmtpReminders<'_> {
        fn remind(&mut self, booking: &Booking) {
            let html = format!("<p>À demain : {}</p>", booking.event);
            self.smtp.send(&booking.email, "C’est demain !", &html);
        }
    }
}
// #endregion detail

#[cfg(test)]
mod tests {
    use super::reminders::{Booking, ReminderSender, send_reminders};
    use super::smtp_client::{Mail, SmtpClient};
    use super::smtp_reminders::SmtpReminders;

    fn bookings() -> [Booking; 2] {
        [("ana", "Rock", 1), ("bob", "Jazz", 5)].map(|(name, event, days_left)| Booking {
            email: format!("{name}@example.com"),
            event: event.into(),
            days_left,
        })
    }

    #[test]
    fn le_detail_envoie_le_rappel_par_email() {
        let mut smtp = SmtpClient::default();
        send_reminders(&bookings(), &mut SmtpReminders { smtp: &mut smtp });
        assert_eq!(
            smtp.sent,
            [Mail {
                to: "ana@example.com".into(),
                subject: "C’est demain !".into(),
                html: "<p>À demain : Rock</p>".into(),
            }]
        );
    }

    #[test]
    fn la_regle_se_teste_sans_email_ni_html() {
        struct FakeSender(Vec<String>);
        impl ReminderSender for FakeSender {
            fn remind(&mut self, booking: &Booking) {
                self.0.push(booking.event.clone());
            }
        }
        let mut sender = FakeSender(Vec::new());
        send_reminders(&bookings(), &mut sender);
        assert_eq!(sender.0, ["Rock"]);
    }
}
