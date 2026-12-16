//! Tell, Don't Ask · Billetterie : payer une commande avec une carte cadeau.
//! La carte couvre ce qu'elle peut ; le reste se paie autrement. Expirée, elle ne couvre rien.

/// (année, mois, jour) : les tuples se comparent dans cet ordre. Suffisant pour l'exemple.
pub type Date = (u16, u8, u8);

// #region before
pub struct OpenCard {
    pub balance_cents: u64,
    pub expires_on: Date,
}

/// Le site interroge la carte, décide, puis modifie son solde.
pub fn pay_online(card: &mut OpenCard, total_cents: u64, today: Date) -> u64 {
    if today > card.expires_on {
        return 0;
    }
    let covered = card.balance_cents.min(total_cents);
    card.balance_cents -= covered;
    covered
}

/// Le guichet refait la même chose… et oublie l'expiration.
pub fn pay_at_desk(card: &mut OpenCard, total_cents: u64) -> u64 {
    let covered = card.balance_cents.min(total_cents);
    card.balance_cents -= covered;
    covered
}
// #endregion before

// #region after
pub struct GiftCard {
    balance_cents: u64,
    expires_on: Date,
}

impl GiftCard {
    pub fn new(balance_cents: u64, expires_on: Date) -> Self {
        Self {
            balance_cents,
            expires_on,
        }
    }

    /// On dit à la carte de payer. Elle applique ses règles et renvoie le montant couvert.
    #[must_use = "le reste à payer dépend du montant couvert"]
    pub fn redeem(&mut self, total_cents: u64, today: Date) -> u64 {
        if today > self.expires_on {
            return 0;
        }
        let covered = self.balance_cents.min(total_cents);
        self.balance_cents -= covered;
        covered
    }

    /// Une question sans effet (`&self`), pour l'affichage.
    pub fn balance_cents(&self) -> u64 {
        self.balance_cents
    }
}
// #endregion after

// #region ask
/// Demander est normal ici : on affiche, on ne décide rien à la place de la carte.
pub fn balance_label(card: &GiftCard) -> String {
    let cents = card.balance_cents();
    format!("Solde : {}.{:02} €", cents / 100, cents % 100)
}
// #endregion ask

#[cfg(test)]
mod tests {
    use super::*;

    const JUNE_30: Date = (2026, 6, 30);
    const JULY_1: Date = (2026, 7, 1);
    const YEAR_END: Date = (2026, 12, 31);

    #[test]
    fn avant_la_regle_recopiee_diverge_le_guichet_accepte_une_carte_expiree() {
        let mut expired = OpenCard {
            balance_cents: 5000,
            expires_on: JUNE_30,
        };
        assert_eq!(pay_online(&mut expired, 4500, JULY_1), 0);
        assert_eq!(pay_at_desk(&mut expired, 4500), 4500);
    }

    #[test]
    fn apres_la_carte_expiree_ne_couvre_rien() {
        let mut card = GiftCard::new(5000, JUNE_30);
        assert_eq!(card.redeem(4500, JULY_1), 0);
        assert_eq!(card.balance_cents(), 5000);
    }

    #[test]
    fn la_carte_est_valable_jusqu_au_jour_d_expiration_inclus() {
        assert_eq!(GiftCard::new(5000, JUNE_30).redeem(4500, JUNE_30), 4500);
    }

    #[test]
    fn couvre_au_plus_le_solde() {
        let mut card = GiftCard::new(5000, YEAR_END);
        assert_eq!(card.redeem(4500, JULY_1), 4500);
        assert_eq!(card.redeem(4500, JULY_1), 500);
        assert_eq!(card.balance_cents(), 0);
    }

    #[test]
    fn afficher_le_solde_ne_change_rien() {
        let card = GiftCard::new(5000, YEAR_END);
        assert_eq!(balance_label(&card), "Solde : 50.00 €");
        assert_eq!(card.balance_cents(), 5000);
    }
}
