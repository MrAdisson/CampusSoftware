// Généré depuis la fiche patterns/ddd/entity (bloc « booking.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use super::value_object::StayPeriod;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct BookingId(pub u128);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Status {
    Confirmed,
    Cancelled,
}

#[derive(Debug, Clone)]
pub struct Booking {
    id: BookingId,
    period: StayPeriod,
    status: Status,
}

impl Booking {
    pub fn new(id: BookingId, period: StayPeriod) -> Self {
        Self {
            id,
            period,
            status: Status::Confirmed,
        }
    }

    pub fn id(&self) -> BookingId {
        self.id
    }
    pub fn period(&self) -> StayPeriod {
        self.period
    }
    pub fn status(&self) -> Status {
        self.status
    }

    pub fn reschedule(&mut self, period: StayPeriod) -> Result<(), String> {
        if self.status == Status::Cancelled {
            return Err(format!("réservation {:?} annulée", self.id));
        }
        self.period = period;
        Ok(())
    }

    pub fn cancel(&mut self) {
        self.status = Status::Cancelled;
    }
}

impl PartialEq for Booking {
    fn eq(&self, other: &Self) -> bool {
        self.id == other.id // l'identité seule, pas les champs
    }
}
impl Eq for Booking {}
