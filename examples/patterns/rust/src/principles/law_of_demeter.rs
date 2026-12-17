//! Loi de Déméter · Billetterie : envoyer le rappel d'un événement à l'acheteur.
//! Un comité d'entreprise désigne un contact, qui doit recevoir les messages à sa place.

// #region before
pub struct Contact {
    pub email: String,
}

pub struct OpenCustomer {
    pub contact: Contact,
    pub delegate: Option<Box<OpenCustomer>>,
}

pub struct OpenOrder {
    pub event_id: String,
    pub customer: OpenCustomer,
}

/// Trois objets traversés. Qui pense au contact désigné ? Chaque appelant doit y penser.
pub fn reminder_before(order: &OpenOrder) -> String {
    format!(
        "{} : rappel pour {}",
        order.customer.contact.email, order.event_id
    )
}
// #endregion before

// #region after
pub struct Customer {
    email: String,
    delegate: Option<Box<Customer>>,
}

impl Customer {
    pub fn new(email: &str, delegate: Option<Customer>) -> Self {
        Self {
            email: email.to_string(),
            delegate: delegate.map(Box::new),
        }
    }

    /// Le client sait qui doit recevoir ses messages.
    fn notification_email(&self) -> &str {
        match &self.delegate {
            Some(delegate) => delegate.notification_email(),
            None => &self.email,
        }
    }
}

pub struct Order {
    event_id: String,
    customer: Customer,
}

impl Order {
    pub fn new(event_id: &str, customer: Customer) -> Self {
        Self {
            event_id: event_id.to_string(),
            customer,
        }
    }

    pub fn event_id(&self) -> &str {
        &self.event_id
    }

    pub fn notification_email(&self) -> &str {
        self.customer.notification_email()
    }
}

/// Un seul interlocuteur : la commande reçue en paramètre.
pub fn reminder(order: &Order) -> String {
    format!(
        "{} : rappel pour {}",
        order.notification_email(),
        order.event_id()
    )
}
// #endregion after

// #region allowed
pub struct Ticket {
    pub seat: String,
    pub cancelled: bool,
}

/// Cinq appels enchaînés, aucune violation : chacun rend une valeur neuve, créée pour nous.
pub fn seat_list(tickets: &[Ticket]) -> String {
    tickets
        .iter()
        .filter(|ticket| !ticket.cancelled)
        .map(|ticket| ticket.seat.as_str())
        .collect::<Vec<_>>()
        .join(", ")
}
// #endregion allowed

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sans_contact_designe_le_rappel_va_a_l_acheteur() {
        let order = Order::new("rock-25", Customer::new("ana@example.com", None));
        assert_eq!(reminder(&order), "ana@example.com : rappel pour rock-25");
    }

    #[test]
    fn avant_l_appelant_navigue_et_ignore_le_contact_designe() {
        let open = |email: &str, delegate| OpenCustomer {
            contact: Contact {
                email: email.to_string(),
            },
            delegate,
        };
        let order = OpenOrder {
            event_id: "rock-25".to_string(),
            customer: open(
                "ce@example.com",
                Some(Box::new(open("lea@example.com", None))),
            ),
        };
        assert_eq!(
            reminder_before(&order),
            "ce@example.com : rappel pour rock-25"
        );
    }

    #[test]
    fn apres_la_regle_est_dans_customer() {
        let lea = Customer::new("lea@example.com", None);
        let order = Order::new("rock-25", Customer::new("ce@example.com", Some(lea)));
        assert_eq!(reminder(&order), "lea@example.com : rappel pour rock-25");
    }

    #[test]
    fn une_chaine_de_transformations_n_est_pas_une_violation() {
        let tickets =
            [("B12", false), ("B13", true), ("B14", false)].map(|(seat, cancelled)| Ticket {
                seat: seat.to_string(),
                cancelled,
            });
        assert_eq!(seat_list(&tickets), "B12, B14");
    }
}
