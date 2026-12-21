//! Code des fiches, extrait par `pnpm snippets` (voir examples/snippets.json).
//! Ces fichiers sont générés : on corrige la fiche, puis on régénère.

pub mod aggregate;
pub mod chat_cost;
pub mod dependency_injection;
pub mod discriminated_unions;
pub mod domain_event;
pub mod domain_service;
pub mod dto;
pub mod entity;
pub mod exhaustive_checks;
pub mod from_into_effort;
pub mod from_into_import;
pub mod newtype;
pub mod receipts;
pub mod repository;
pub mod reranking;
pub mod result_type;
pub mod specification;
pub mod value_object;

/// What the Newtype and Discriminated Unions pages promise must NOT compile.
///
/// Swapped identifiers:
/// ```compile_fail,E0308
/// use campus_patterns::snippets::newtype::{refund, BookingId, GuestId};
/// refund(GuestId(7), BookingId(42));
/// ```
/// An unchecked card number (private field):
/// ```compile_fail,E0423
/// let card = campus_patterns::snippets::newtype::CardNumber("x".into());
/// ```
/// A conversion that can fail has no `From`, only `TryFrom`:
/// ```compile_fail,E0277
/// use campus_patterns::snippets::from_into_effort::Effort;
/// let effort: Effort = 7u8.into();
/// ```
/// A forgotten case:
/// ```compile_fail,E0004
/// use campus_patterns::snippets::discriminated_unions::RoomSearch;
/// fn f(s: &RoomSearch) -> u8 {
///     match s {
///         RoomSearch::Idle => 0,
///     }
/// }
/// ```
pub mod compile_errors {}

#[cfg(test)]
mod tests;
