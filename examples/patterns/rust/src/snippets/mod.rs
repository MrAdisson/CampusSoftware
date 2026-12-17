//! Code des fiches, extrait par `pnpm snippets` (voir examples/snippets.json).
//! Ces fichiers sont générés : on corrige la fiche, puis on régénère.

pub mod aggregate;
pub mod dependency_injection;
pub mod domain_event;
pub mod domain_service;
pub mod dto;
pub mod entity;
pub mod repository;
pub mod specification;
pub mod value_object;

#[cfg(test)]
mod tests;
