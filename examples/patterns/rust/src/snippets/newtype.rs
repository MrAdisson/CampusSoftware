// Généré depuis la fiche patterns/idioms-rust/newtype (bloc « newtypes.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct BookingId(pub u32);

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct GuestId(pub u32);

pub fn refund(booking: BookingId, guest: GuestId) -> String {
    format!("réservation {} remboursée au client {}", booking.0, guest.0)
}

/// Un numéro de carte : toujours valide, jamais affiché en entier.
#[derive(Clone, PartialEq, Eq)]
pub struct CardNumber(String); // champ privé : on passe par `parse`

impl CardNumber {
    pub fn parse(text: &str) -> Result<Self, String> {
        let digits: String = text.chars().filter(|c| !c.is_whitespace()).collect();
        let valid = (12..=19).contains(&digits.len()) && digits.chars().all(|c| c.is_ascii_digit());
        if valid {
            Ok(Self(digits))
        } else {
            Err("numéro de carte invalide".into())
        }
    }
}

impl fmt::Debug for CardNumber {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "CardNumber(**** {})", &self.0[self.0.len() - 4..])
    }
}
