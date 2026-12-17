//! Séparation des préoccupations · Billetterie : un devis de groupe demandé depuis
//! le terminal du guichet (« rock-25 12 »). À partir de 10 billets : 10 % de remise.

use std::fmt;
use std::str::FromStr;

// #region before
/// Lire la demande, calculer, mettre en forme, tracer : quatre préoccupations mêlées.
pub fn quote_before(input: &str, journal: &mut Vec<String>) -> String {
    let parsed = input
        .split_once(' ')
        .and_then(|(event_id, count)| Some((event_id, count.parse::<u32>().ok()?)))
        .filter(|(_, quantity)| *quantity >= 1);
    let text = match parsed {
        Some((event_id, quantity)) => {
            let mut cents = u64::from(quantity) * 4500;
            if quantity >= 10 {
                cents -= cents / 10;
            }
            let (euros, rest) = (cents / 100, cents % 100);
            format!("{quantity} billets {event_id} : {euros}.{rest:02} €")
        }
        None => "demande illisible".to_string(),
    };
    journal.push(format!("{input} → {text}"));
    text
}
// #endregion before

// #region after
#[derive(Debug, PartialEq)]
pub struct GroupRequest {
    pub event_id: String,
    pub quantity: u32,
}

/// Entrée : du texte à une demande valide.
impl FromStr for GroupRequest {
    type Err = &'static str;

    fn from_str(input: &str) -> Result<Self, Self::Err> {
        let (event_id, count) = input.split_once(' ').ok_or("demande illisible")?;
        match count.parse() {
            Ok(quantity) if quantity >= 1 => Ok(Self {
                event_id: event_id.to_string(),
                quantity,
            }),
            _ => Err("demande illisible"),
        }
    }
}

/// Métier : la règle de prix, testable sans texte ni journal.
pub fn group_price_cents(quantity: u32) -> u64 {
    let cents = u64::from(quantity) * 4500;
    if quantity >= 10 {
        cents - cents / 10
    } else {
        cents
    }
}

pub struct Quote {
    request: GroupRequest,
    cents: u64,
}

/// Sortie : la mise en forme.
impl fmt::Display for Quote {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let GroupRequest { event_id, quantity } = &self.request;
        let (euros, rest) = (self.cents / 100, self.cents % 100);
        write!(f, "{quantity} billets {event_id} : {euros}.{rest:02} €")
    }
}

/// L'assemblage : le seul endroit qui connaît les trois.
pub fn quote(input: &str) -> String {
    match input.parse::<GroupRequest>() {
        Ok(request) => {
            let cents = group_price_cents(request.quantity);
            Quote { request, cents }.to_string()
        }
        Err(reason) => reason.to_string(),
    }
}
// #endregion after

// #region crosscutting
/// Le journal enveloppe n'importe quelle commande, qui n'en sait rien.
pub fn audited(
    journal: &mut Vec<String>,
    command: impl Fn(&str) -> String,
) -> impl FnMut(&str) -> String {
    move |input| {
        let output = command(input);
        journal.push(format!("{input} → {output}"));
        output
    }
}
// Usage : let mut handle = audited(&mut journal, quote);
// #endregion crosscutting

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn meme_resultat_et_meme_journal() {
        for input in ["rock-25 2", "rock-25 12", "rock-25", "rock-25 0"] {
            let (mut before, mut after) = (vec![], vec![]);
            let expected = quote_before(input, &mut before);
            assert_eq!(audited(&mut after, quote)(input), expected);
            assert_eq!(after, before);
        }
    }

    #[test]
    fn calcule_un_devis_complet() {
        assert_eq!(quote("rock-25 12"), "12 billets rock-25 : 486.00 €");
        assert_eq!(quote("rock-25"), "demande illisible");
    }

    #[test]
    fn la_regle_de_prix_se_teste_seule() {
        assert_eq!(group_price_cents(9), 40_500);
        assert_eq!(group_price_cents(10), 40_500); // la remise démarre à 10
    }

    #[test]
    fn la_lecture_se_teste_seule() {
        assert_eq!(
            "rock-25 12".parse(),
            Ok(GroupRequest {
                event_id: "rock-25".to_string(),
                quantity: 12
            })
        );
        assert!("rock-25 douze".parse::<GroupRequest>().is_err());
    }
}
