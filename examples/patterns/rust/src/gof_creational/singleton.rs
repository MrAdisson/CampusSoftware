//! Singleton · Billetterie : un registre de métriques (billets vendus par événement).
//! Il en faut une seule instance dans l'application.

use std::collections::HashMap;
use std::sync::{LazyLock, Mutex};

// #region injected
/// Une struct ordinaire. L'unicité se décide dans `main`, pas dans le type.
#[derive(Default)]
pub struct MetricsRegistry {
    counts: Mutex<HashMap<String, u64>>,
}

impl MetricsRegistry {
    pub fn increment(&self, name: &str, by: u64) {
        *self.counts.lock().unwrap().entry(name.into()).or_default() += by;
    }
    pub fn value(&self, name: &str) -> u64 {
        self.counts.lock().unwrap().get(name).copied().unwrap_or(0)
    }
}

/// Le service reçoit une référence : la dépendance est visible, et l'emprunt
/// garantit que le registre vit au moins aussi longtemps que le service.
pub struct SalesService<'a> {
    metrics: &'a MetricsRegistry,
}

impl<'a> SalesService<'a> {
    pub fn new(metrics: &'a MetricsRegistry) -> Self {
        Self { metrics }
    }
    pub fn sell(&self, event_id: &str, quantity: u64) {
        self.metrics
            .increment(&format!("sold.{event_id}"), quantity);
    }
}
// #endregion injected

// #region global
/// Si un global est vraiment nécessaire : `LazyLock` l'initialise au premier accès,
/// une seule fois, de façon thread-safe. Le `Mutex` interne rend la mutation explicite.
pub static METRICS: LazyLock<MetricsRegistry> = LazyLock::new(MetricsRegistry::default);

pub fn sell_with_global(event_id: &str, quantity: u64) {
    METRICS.increment(&format!("sold.{event_id}"), quantity);
}
// #endregion global

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn avec_injection_chaque_test_a_son_instance() {
        let metrics = MetricsRegistry::default();
        SalesService::new(&metrics).sell("jazz", 2);
        SalesService::new(&metrics).sell("jazz", 3);
        assert_eq!(metrics.value("sold.jazz"), 5);
    }

    #[test]
    fn le_global_est_partage() {
        sell_with_global("rock", 1);
        // Les tests Rust tournent en parallèle : on ne peut affirmer qu'un minimum.
        assert!(METRICS.value("sold.rock") >= 1);
    }
}
