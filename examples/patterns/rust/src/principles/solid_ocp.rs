//! Ouvert/fermé · Billetterie : vérifier une réservation avant de l'accepter.
//! Les règles changent d'un événement à l'autre, et il en arrive de nouvelles.

pub struct Booking {
    pub quantity: u32,
    pub buyer_age: u32,
    pub member: bool,
}

// #region before
/// Chaque nouvelle règle rouvre cette fonction, pour tous les événements.
pub fn refusals_before(booking: &Booking, adults_only: bool) -> Vec<String> {
    let mut refusals = Vec::new();
    if booking.quantity > 6 {
        refusals.push("6 billets au maximum".to_string());
    }
    if adults_only && booking.buyer_age < 18 {
        refusals.push("Réservé aux 18 ans et plus".to_string());
    }
    refusals
}
// #endregion before

// #region after
/// Le point d'extension : une règle renvoie un motif de refus, ou rien.
pub type BookingRule = Box<dyn Fn(&Booking) -> Option<String>>;

pub fn max_tickets(max: u32) -> BookingRule {
    Box::new(move |b| (b.quantity > max).then(|| format!("{max} billets au maximum")))
}

pub fn min_age(age: u32) -> BookingRule {
    Box::new(move |b| (b.buyer_age < age).then(|| format!("Réservé aux {age} ans et plus")))
}

/// Fermé : cette fonction ne change pas quand une règle s'ajoute.
pub fn refusals(rules: &[BookingRule], booking: &Booking) -> Vec<String> {
    rules.iter().filter_map(|rule| rule(booking)).collect()
}

/// Ajoutée plus tard, sans toucher au code au-dessus.
pub fn members_only() -> BookingRule {
    Box::new(|b| (!b.member).then(|| "Prévente réservée aux abonnés".to_string()))
}
// #endregion after

// #region closed
/// Trois états, fixés par le métier : ici, un match est plus simple.
pub enum TicketStatus {
    Valid,
    Scanned,
    Cancelled,
}

pub fn gate_message(status: &TicketStatus) -> &'static str {
    match status {
        // sans bras `_` : un état oublié ne compile pas
        TicketStatus::Valid => "Entrée autorisée",
        TicketStatus::Scanned => "Billet déjà utilisé",
        TicketStatus::Cancelled => "Billet annulé",
    }
}
// #endregion closed

#[cfg(test)]
mod tests {
    use super::*;

    const TEENAGER: Booking = Booking {
        quantity: 8,
        buyer_age: 16,
        member: false,
    };

    #[test]
    fn avant_et_apres_donnent_les_memes_refus() {
        let expected = ["6 billets au maximum", "Réservé aux 18 ans et plus"];
        assert_eq!(refusals_before(&TEENAGER, true), expected);
        assert_eq!(
            refusals(&[max_tickets(6), min_age(18)], &TEENAGER),
            expected
        );
    }

    #[test]
    fn une_regle_s_ajoute_sans_modifier_refusals() {
        assert_eq!(
            refusals(&[max_tickets(10), members_only()], &TEENAGER),
            ["Prévente réservée aux abonnés"]
        );
        assert!(refusals(&[], &TEENAGER).is_empty());
    }

    #[test]
    fn un_ensemble_ferme_se_traite_avec_un_match() {
        assert_eq!(gate_message(&TicketStatus::Valid), "Entrée autorisée");
        assert_eq!(gate_message(&TicketStatus::Scanned), "Billet déjà utilisé");
        assert_eq!(gate_message(&TicketStatus::Cancelled), "Billet annulé");
    }
}
