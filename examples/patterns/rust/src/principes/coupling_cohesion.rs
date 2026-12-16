//! Couplage · Billetterie : la billetterie exporte les billets dans un fichier,
//! le tourniquet le lit et refuse les billets déjà scannés.

// #region before
/// Le tourniquet connaît la POSITION du statut et le SENS du chiffre 2.
pub fn admitted_before(file: &str) -> Vec<&str> {
    file.lines()
        .skip(1) // l'en-tête
        .map(|line| line.split(';').collect::<Vec<_>>())
        .filter(|columns| columns[2] != "2")
        .map(|columns| columns[0])
        .collect()
}
// #endregion before

// #region after
#[derive(Debug, PartialEq)]
pub enum Status {
    Valid,
    AlreadyScanned,
}

#[derive(Debug, PartialEq)]
pub struct Ticket {
    pub code: String,
    pub status: Status,
}

/// Le seul endroit qui connaît le format : colonnes trouvées par leur nom, chiffres traduits.
pub fn read_tickets(file: &str) -> Result<Vec<Ticket>, String> {
    let mut rows = file.lines().map(|line| line.split(';').collect::<Vec<_>>());
    let header = rows.next().ok_or("fichier vide")?;
    let column = |name: &str| {
        header
            .iter()
            .position(|title| *title == name)
            .ok_or(format!("colonne absente : {name}"))
    };
    let (code_at, status_at) = (column("code")?, column("status")?);

    rows.map(|row| {
        let status = match row[status_at] {
            "1" => Status::Valid,
            "2" => Status::AlreadyScanned,
            other => return Err(format!("statut inconnu : {other}")),
        };
        Ok(Ticket {
            code: row[code_at].to_string(),
            status,
        })
    })
    .collect()
}

/// Le tourniquet ne dépend plus que de noms.
pub fn admitted(tickets: &[Ticket]) -> Vec<&str> {
    tickets
        .iter()
        .filter(|ticket| ticket.status == Status::Valid)
        .map(|ticket| ticket.code.as_str())
        .collect()
}
// #endregion after

#[cfg(test)]
mod tests {
    use super::*;

    const V1: &str = "code;zone;status\nrock-25-1;B;1\nrock-25-2;B;2\n";
    // La billetterie ajoute une colonne « gate » : le même contenu, un format qui a bougé.
    const V2: &str = "code;gate;zone;status\nrock-25-1;nord;B;1\nrock-25-2;nord;B;2\n";

    #[test]
    fn les_deux_versions_refusent_le_billet_deja_scanne() {
        assert_eq!(admitted_before(V1), ["rock-25-1"]);
        assert_eq!(admitted(&read_tickets(V1).unwrap()), ["rock-25-1"]);
    }

    #[test]
    fn avant_une_colonne_ajoutee_laisse_entrer_un_billet_deja_scanne() {
        assert_eq!(admitted_before(V2), ["rock-25-1", "rock-25-2"]);
    }

    #[test]
    fn apres_la_colonne_ajoutee_ne_change_rien() {
        assert_eq!(admitted(&read_tickets(V2).unwrap()), ["rock-25-1"]);
    }

    #[test]
    fn apres_le_couplage_qui_reste_casse_bruyamment() {
        assert_eq!(
            read_tickets("code;state\nrock-25-1;1"),
            Err("colonne absente : status".to_string())
        );
        assert_eq!(
            read_tickets("code;status\nrock-25-1;9"),
            Err("statut inconnu : 9".to_string())
        );
    }
}
