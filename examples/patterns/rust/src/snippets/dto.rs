// Généré depuis la fiche patterns/enterprise/dto (bloc « booking_response.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use super::entity::{Booking, Status};

#[derive(Debug, PartialEq)]
pub struct BookingResponse {
    pub id: String,
    pub check_in: String,
    pub check_out: String,
    pub nights: i64,
    pub cancelled: bool,
}

impl From<&Booking> for BookingResponse {
    fn from(b: &Booking) -> Self {
        Self {
            id: b.id().0.to_string(),
            check_in: b.period().check_in().to_string(),
            check_out: b.period().check_out().to_string(),
            nights: b.period().nights(),
            cancelled: b.status() == Status::Cancelled,
        }
    }
}
