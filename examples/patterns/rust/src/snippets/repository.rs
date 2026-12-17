// Généré depuis la fiche patterns/enterprise/repository (bloc « booking_repository.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use super::entity::{Booking, BookingId};

use chrono::NaiveDate;
use std::collections::HashMap;

pub trait BookingRepository {
    fn by_id(&self, id: BookingId) -> Option<Booking>;
    fn arriving_on(&self, day: NaiveDate) -> Vec<Booking>;
    fn save(&mut self, booking: Booking);
}

#[derive(Default)]
pub struct InMemoryBookingRepository {
    items: HashMap<BookingId, Booking>,
}

impl BookingRepository for InMemoryBookingRepository {
    fn by_id(&self, id: BookingId) -> Option<Booking> {
        self.items.get(&id).cloned()
    }

    fn arriving_on(&self, day: NaiveDate) -> Vec<Booking> {
        let mut found: Vec<Booking> = self
            .items
            .values()
            .filter(|b| b.period().check_in() == day)
            .cloned()
            .collect();
        found.sort_by_key(|b| b.id().0); // ordre stable : un HashMap n'en a pas
        found
    }

    fn save(&mut self, booking: Booking) {
        self.items.insert(booking.id(), booking);
    }
}
