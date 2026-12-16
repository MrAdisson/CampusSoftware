//! Abstract Factory · Billetterie : payer via un prestataire.
//! Chaque prestataire fournit une FAMILLE d'objets qui doivent aller ensemble.
//! (Prestataires fictifs, signatures simplifiées : seul le pattern compte ici.)

// #region abstract-factory
/// Les produits abstraits.
pub trait PaymentSession {
    fn redirect_url(&self) -> String;
}
pub trait WebhookVerifier {
    fn verify(&self, payload: &str, signature: &str) -> bool;
}

/// La fabrique abstraite. Les types associés lient les produits à leur famille :
/// le compilateur garantit qu'une session et un vérificateur viennent du même prestataire.
pub trait PaymentProvider {
    type Session: PaymentSession;
    type Verifier: WebhookVerifier;

    fn create_session(&self, order_id: &str, amount: u64) -> Self::Session;
    fn create_verifier(&self) -> Self::Verifier;
}

/// Le client : générique sur la famille, il ne connaît aucun prestataire précis.
pub struct Checkout<P: PaymentProvider>(pub P);

impl<P: PaymentProvider> Checkout<P> {
    pub fn start(&self, order_id: &str, amount: u64) -> String {
        self.0.create_session(order_id, amount).redirect_url()
    }
    pub fn on_webhook(&self, payload: &str, signature: &str) -> bool {
        self.0.create_verifier().verify(payload, signature)
    }
}
// #endregion abstract-factory

// #region families
/// Famille « carte ».
pub struct CardProvider;
pub struct CardSession(String, u64);
pub struct CardVerifier;

impl PaymentSession for CardSession {
    fn redirect_url(&self) -> String {
        format!("https://pay.card.example/{}?amount={}", self.0, self.1)
    }
}
impl WebhookVerifier for CardVerifier {
    fn verify(&self, payload: &str, signature: &str) -> bool {
        signature == format!("card-v1:{}", payload.len())
    }
}
impl PaymentProvider for CardProvider {
    type Session = CardSession;
    type Verifier = CardVerifier;
    fn create_session(&self, order_id: &str, amount: u64) -> CardSession {
        CardSession(order_id.into(), amount)
    }
    fn create_verifier(&self) -> CardVerifier {
        CardVerifier
    }
}

/// Famille « virement ».
pub struct TransferProvider;
pub struct TransferSession(String, u64);
pub struct TransferVerifier;

impl PaymentSession for TransferSession {
    fn redirect_url(&self) -> String {
        format!(
            "https://bank.example/transfer?ref={}&eur={}",
            self.0,
            self.1 / 100
        )
    }
}
impl WebhookVerifier for TransferVerifier {
    fn verify(&self, payload: &str, signature: &str) -> bool {
        payload
            .get(..8)
            .is_some_and(|head| signature == format!("bank:{head}"))
    }
}
impl PaymentProvider for TransferProvider {
    type Session = TransferSession;
    type Verifier = TransferVerifier;
    fn create_session(&self, order_id: &str, amount: u64) -> TransferSession {
        TransferSession(order_id.into(), amount)
    }
    fn create_verifier(&self) -> TransferVerifier {
        TransferVerifier
    }
}
// #endregion families

#[cfg(test)]
mod tests {
    use super::*;
    const PAYLOAD: &str = r#"{"order":"o-42","status":"paid"}"#;

    #[test]
    fn le_client_fonctionne_avec_toute_famille() {
        assert_eq!(
            Checkout(CardProvider).start("o-42", 9000),
            "https://pay.card.example/o-42?amount=9000"
        );
        assert_eq!(
            Checkout(TransferProvider).start("o-42", 9000),
            "https://bank.example/transfer?ref=o-42&eur=90"
        );
    }

    #[test]
    fn les_produits_d_une_famille_vont_ensemble() {
        let signed_by_card = format!("card-v1:{}", PAYLOAD.len());
        assert!(Checkout(CardProvider).on_webhook(PAYLOAD, &signed_by_card));
        assert!(!Checkout(TransferProvider).on_webhook(PAYLOAD, &signed_by_card));
    }
}
