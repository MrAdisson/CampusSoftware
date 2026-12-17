// Généré depuis la fiche patterns/ddd/specification (bloc « booking_specs.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use std::time::{Duration, SystemTime};

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Status {
    Confirmed,
    Cancelled,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Rate {
    Flexible,
    NonRefundable,
}

pub struct Booking {
    pub status: Status,
    pub rate: Rate,
    pub check_in: SystemTime,
}

pub fn and<T>(a: impl Fn(&T) -> bool, b: impl Fn(&T) -> bool) -> impl Fn(&T) -> bool {
    move |c| a(c) && b(c)
}

pub fn confirmed(b: &Booking) -> bool {
    b.status == Status::Confirmed
}

pub fn flexible_rate(b: &Booking) -> bool {
    b.rate == Rate::Flexible
}

pub fn arrives_after(limit: SystemTime) -> impl Fn(&Booking) -> bool {
    move |b| b.check_in >= limit
}

pub fn free_cancellation(now: SystemTime) -> impl Fn(&Booking) -> bool {
    let limit = now + Duration::from_secs(48 * 3600);
    and(and(confirmed, flexible_rate), arrives_after(limit))
}
