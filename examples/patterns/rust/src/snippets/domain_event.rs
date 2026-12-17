// Généré depuis la fiche patterns/ddd/domain-event (bloc « booking.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use std::time::SystemTime;

#[derive(Debug, Clone, PartialEq)]
pub enum BookingEvent {
    Cancelled {
        booking_id: u64,
        room_id: String,
        at: SystemTime,
    },
}

pub struct Booking {
    id: u64,
    room_id: String,
    cancelled: bool,
}

impl Booking {
    pub fn new(id: u64, room_id: String) -> Self {
        Self {
            id,
            room_id,
            cancelled: false,
        }
    }

    /// Renvoie l'événement au lieu de le stocker : l'appelant le publie.
    #[must_use]
    pub fn cancel(&mut self, at: SystemTime) -> Option<BookingEvent> {
        if self.cancelled {
            return None;
        }
        self.cancelled = true;
        Some(BookingEvent::Cancelled {
            booking_id: self.id,
            room_id: self.room_id.clone(),
            at,
        })
    }
}
