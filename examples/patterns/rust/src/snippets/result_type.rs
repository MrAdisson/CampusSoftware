// Généré depuis la fiche patterns/modern/result-type (bloc « gift_card.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
// montants en centimes, dates au format AAAA-MM-JJ
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GiftCard {
    pub code: String,
    pub balance: u32,
    pub expires_on: String,
}

#[derive(Debug, PartialEq, Eq)]
pub enum GiftCardError {
    UnknownCode,
    Expired { on: String },
    InsufficientBalance { missing: u32 },
}

fn find<'a>(cards: &'a [GiftCard], code: &str) -> Result<&'a GiftCard, GiftCardError> {
    cards
        .iter()
        .find(|card| card.code == code)
        .ok_or(GiftCardError::UnknownCode)
}

fn check_date(card: &GiftCard, today: &str) -> Result<(), GiftCardError> {
    if today <= card.expires_on.as_str() {
        Ok(())
    } else {
        Err(GiftCardError::Expired {
            on: card.expires_on.clone(),
        })
    }
}

pub fn pay(
    cards: &[GiftCard],
    code: &str,
    amount: u32, // en centimes
    today: &str,
) -> Result<u32, GiftCardError> {
    let card = find(cards, code)?; // en cas d'Err, la fonction s'arrête ici
    check_date(card, today)?;
    if card.balance < amount {
        return Err(GiftCardError::InsufficientBalance {
            missing: amount - card.balance,
        });
    }
    Ok(card.balance - amount)
}
