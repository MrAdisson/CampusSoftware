//! Idempotence · Billetterie : un paiement rejoué avec la même clé ne débite qu'une fois.
//! Le `KeyStore` en mémoire tient le rôle d'une table dont la clé est unique.

use std::collections::HashMap;
use std::sync::Mutex;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PaymentRequest {
    pub order_id: String,
    pub amount_cents: u32,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Payment {
    pub id: String,
    pub amount_cents: u32,
}

/// Le prestataire n'a pas répondu : on ne sait pas s'il a débité.
#[derive(Debug, PartialEq, Eq)]
pub struct GatewayTimeout;

/// Le prestataire de paiement. Lui aussi reçoit la clé, et reconnaît donc un rejeu.
pub trait Gateway {
    fn charge(&self, key: &str, request: &PaymentRequest) -> Result<Payment, GatewayTimeout>;
}

// #region outcome
#[derive(Debug, PartialEq, Eq)]
pub enum Outcome {
    Paid(Payment),
    /// HTTP 409 : la première requête tourne encore.
    InProgress,
    /// HTTP 422 : même clé, autre contenu.
    Mismatch,
}
// #endregion outcome

// #region keys
enum State {
    Running,
    Interrupted,
    Done(Payment),
}

#[derive(Default)]
pub struct KeyStore {
    rows: Mutex<HashMap<String, (PaymentRequest, State)>>,
}

impl KeyStore {
    /// Réserve la clé. `None` : elle est à nous, il faut exécuter l'opération.
    fn claim(&self, key: &str, request: &PaymentRequest) -> Option<Outcome> {
        let mut rows = self.rows.lock().unwrap();
        let Some((known, state)) = rows.get_mut(key) else {
            rows.insert(key.into(), (request.clone(), State::Running));
            return None;
        };
        if known != request {
            return Some(Outcome::Mismatch);
        }
        match state {
            State::Done(payment) => Some(Outcome::Paid(payment.clone())),
            State::Running => Some(Outcome::InProgress),
            State::Interrupted => {
                *state = State::Running; // on reprend la tentative interrompue
                None
            }
        }
    }

    fn set(&self, key: &str, new_state: State) {
        if let Some((_, state)) = self.rows.lock().unwrap().get_mut(key) {
            *state = new_state;
        }
    }
}
// #endregion keys

// #region charge
pub struct PaymentApi<G> {
    pub keys: KeyStore,
    pub gateway: G,
}

impl<G: Gateway> PaymentApi<G> {
    pub fn charge(&self, key: &str, request: &PaymentRequest) -> Result<Outcome, GatewayTimeout> {
        // AVANT l'effet, jamais après
        if let Some(known) = self.keys.claim(key, request) {
            return Ok(known);
        }
        match self.gateway.charge(key, request) {
            Ok(payment) => {
                self.keys.set(key, State::Done(payment.clone()));
                Ok(Outcome::Paid(payment))
            }
            Err(timeout) => {
                // A-t-on débité ? On ne sait pas. Reprendre est sans danger
                // seulement parce que le prestataire reçoit la même clé.
                self.keys.set(key, State::Interrupted);
                Err(timeout)
            }
        }
    }
}
// #endregion charge

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering::SeqCst};
    use std::sync::mpsc;
    use std::thread;

    /// Il débite une fois par clé, et peut perdre sa réponse ou attendre.
    #[derive(Default)]
    struct FakeGateway {
        calls: AtomicUsize,
        debits: Mutex<HashMap<String, Payment>>,
        lose_next_response: AtomicBool,
        /// Prévient qu'un appel est entré, puis attend le feu vert.
        pause: Mutex<Option<(mpsc::Sender<()>, mpsc::Receiver<()>)>>,
    }

    impl Gateway for FakeGateway {
        fn charge(&self, key: &str, request: &PaymentRequest) -> Result<Payment, GatewayTimeout> {
            self.calls.fetch_add(1, SeqCst);
            if let Some((entered, gate)) = self.pause.lock().unwrap().take() {
                entered.send(()).unwrap();
                gate.recv().unwrap();
            }
            let mut debits = self.debits.lock().unwrap();
            let id = format!("pay-{}", debits.len() + 1);
            let payment = debits
                .entry(key.into())
                .or_insert(Payment {
                    id,
                    amount_cents: request.amount_cents,
                })
                .clone();
            if self.lose_next_response.swap(false, SeqCst) {
                return Err(GatewayTimeout);
            }
            Ok(payment)
        }
    }

    fn api() -> PaymentApi<FakeGateway> {
        PaymentApi {
            keys: KeyStore::default(),
            gateway: FakeGateway::default(),
        }
    }

    fn request(amount_cents: u32) -> PaymentRequest {
        PaymentRequest {
            order_id: "order-42".into(),
            amount_cents,
        }
    }

    fn paid() -> Outcome {
        Outcome::Paid(Payment {
            id: "pay-1".into(),
            amount_cents: 9000,
        })
    }

    #[test]
    fn rejoue_la_reponse_sans_rappeler_le_prestataire() {
        let api = api();
        assert_eq!(api.charge("key-1", &request(9000)), Ok(paid()));
        assert_eq!(api.charge("key-1", &request(9000)), Ok(paid()));
        assert_eq!(api.gateway.calls.load(SeqCst), 1);
    }

    #[test]
    fn deux_cles_differentes_font_deux_paiements() {
        let api = api();
        api.charge("key-1", &request(9000)).unwrap();
        api.charge("key-2", &request(9000)).unwrap();
        assert_eq!(api.gateway.debits.lock().unwrap().len(), 2);
    }

    #[test]
    fn refuse_la_meme_cle_avec_un_autre_contenu() {
        let api = api();
        api.charge("key-1", &request(9000)).unwrap();
        assert_eq!(api.charge("key-1", &request(100)), Ok(Outcome::Mismatch));
        assert_eq!(api.gateway.calls.load(SeqCst), 1);
    }

    #[test]
    fn refuse_la_seconde_requete_tant_que_la_premiere_tourne() {
        let api = api();
        let (entered_tx, entered_rx) = mpsc::channel();
        let (gate_tx, gate_rx) = mpsc::channel();
        *api.gateway.pause.lock().unwrap() = Some((entered_tx, gate_rx));

        thread::scope(|s| {
            let first = s.spawn(|| api.charge("key-1", &request(9000)));
            entered_rx.recv().unwrap();
            let second = api.charge("key-1", &request(9000));
            gate_tx.send(()).unwrap();
            assert_eq!(second, Ok(Outcome::InProgress));
            assert_eq!(first.join().unwrap(), Ok(paid()));
        });
        assert_eq!(api.charge("key-1", &request(9000)), Ok(paid()));
        assert_eq!(api.gateway.calls.load(SeqCst), 1);
    }

    #[test]
    fn huit_requetes_simultanees_un_seul_debit() {
        let api = api();
        let outcomes: Vec<_> = thread::scope(|s| {
            let handles: Vec<_> = (0..8)
                .map(|_| s.spawn(|| api.charge("key-1", &request(9000)).unwrap()))
                .collect();
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        assert!(outcomes.contains(&paid()));
        assert!(
            outcomes
                .iter()
                .all(|o| *o == paid() || *o == Outcome::InProgress)
        );
        assert_eq!(api.gateway.calls.load(SeqCst), 1);
    }

    #[test]
    fn reprend_apres_une_reponse_perdue_sans_second_debit() {
        let api = api();
        api.gateway.lose_next_response.store(true, SeqCst);
        assert_eq!(api.charge("key-1", &request(9000)), Err(GatewayTimeout));

        assert_eq!(api.charge("key-1", &request(9000)), Ok(paid()));
        assert_eq!(api.gateway.calls.load(SeqCst), 2);
        assert_eq!(api.gateway.debits.lock().unwrap().len(), 1);
    }
}
