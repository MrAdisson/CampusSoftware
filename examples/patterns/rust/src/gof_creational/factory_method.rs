//! Factory Method · Billetterie : émettre des billets dans le bon format (PDF, wallet…).
//! L'algorithme d'émission est commun ; seule la création du billet varie.

#[derive(Debug, Clone, PartialEq)]
pub struct Seat {
    pub event_id: String,
    pub row: String,
    pub number: u32,
    pub holder: String,
}

#[derive(Debug, PartialEq)]
pub enum IssueError {
    NoSeats,
    MixedEvents,
}

fn check(seats: &[Seat]) -> Result<(), IssueError> {
    let first = seats.first().ok_or(IssueError::NoSeats)?;
    if seats.iter().any(|s| s.event_id != first.event_id) {
        return Err(IssueError::MixedEvents);
    }
    Ok(())
}

// #region factory-method
/// Le produit : tout ce que l'émetteur sait d'un billet.
pub trait Ticket {
    fn format(&self) -> &'static str;
    fn render(&self) -> String;
}

/// Le créateur : un trait avec une méthode par défaut (l'émission)
/// et une méthode requise (la création). Pas d'héritage, mais le même partage des rôles.
pub trait TicketIssuer {
    type Output: Ticket;

    /// LA factory method : chaque implémentation choisit le type de billet.
    fn create_ticket(&self, seat: &Seat) -> Self::Output;

    fn issue(&self, seats: &[Seat]) -> Result<Vec<Self::Output>, IssueError> {
        check(seats)?;
        Ok(seats.iter().map(|seat| self.create_ticket(seat)).collect())
    }
}

pub struct PdfIssuer;
pub struct WalletIssuer;

impl TicketIssuer for PdfIssuer {
    type Output = PdfTicket;
    fn create_ticket(&self, seat: &Seat) -> PdfTicket {
        PdfTicket(seat.clone())
    }
}

impl TicketIssuer for WalletIssuer {
    type Output = WalletPass;
    fn create_ticket(&self, seat: &Seat) -> WalletPass {
        WalletPass(seat.clone())
    }
}
// #endregion factory-method

// Les produits concrets : de simples structs qui implémentent Ticket.
pub struct PdfTicket(pub Seat);
pub struct WalletPass(pub Seat);

impl Ticket for PdfTicket {
    fn format(&self) -> &'static str {
        "pdf"
    }
    fn render(&self) -> String {
        let s = &self.0;
        format!(
            "PDF · {} · rang {}, place {} · {}",
            s.event_id, s.row, s.number, s.holder
        )
    }
}

impl Ticket for WalletPass {
    fn format(&self) -> &'static str {
        "wallet"
    }
    fn render(&self) -> String {
        format!(
            r#"{{"event":"{}","seat":"{}{}"}}"#,
            self.0.event_id, self.0.row, self.0.number
        )
    }
}

// #region closure
/// Sans trait dédié : la factory est une closure, le type du billet est inféré.
pub fn issue_with<T: Ticket>(
    make: impl Fn(&Seat) -> T,
    seats: &[Seat],
) -> Result<Vec<T>, IssueError> {
    check(seats)?;
    Ok(seats.iter().map(make).collect())
}

// Usage : issue_with(|s| WalletPass(s.clone()), &seats)
// #endregion closure

#[cfg(test)]
mod tests {
    use super::*;

    fn seat(event: &str, number: u32, holder: &str) -> Seat {
        Seat {
            event_id: event.into(),
            row: "B".into(),
            number,
            holder: holder.into(),
        }
    }

    #[test]
    fn chaque_implementation_cree_son_billet() {
        let seats = [seat("jazz-2027", 12, "Ada"), seat("jazz-2027", 13, "Alan")];
        let pdf = PdfIssuer.issue(&seats).unwrap();
        assert_eq!(
            pdf.iter().map(|t| t.format()).collect::<Vec<_>>(),
            ["pdf", "pdf"]
        );
        assert_eq!(pdf[1].render(), "PDF · jazz-2027 · rang B, place 13 · Alan");
        assert_eq!(WalletIssuer.issue(&seats).unwrap()[0].format(), "wallet");
    }

    #[test]
    fn logique_d_emission_partagee() {
        let mixed = [seat("jazz-2027", 12, "Ada"), seat("rock-2027", 1, "Grace")];
        assert_eq!(
            WalletIssuer.issue(&mixed).err(),
            Some(IssueError::MixedEvents)
        );
        assert_eq!(PdfIssuer.issue(&[]).err(), Some(IssueError::NoSeats));
    }

    #[test]
    fn variante_closure() {
        let seats = [seat("jazz-2027", 12, "Ada")];
        let tickets = issue_with(|s| WalletPass(s.clone()), &seats).unwrap();
        assert_eq!(tickets[0].render(), r#"{"event":"jazz-2027","seat":"B12"}"#);
    }
}
