//! Modèles de cohérence · Billetterie : un primaire, des réplicas en retard, et une session
//! qui relit toujours ce qu'elle a écrit. Simulation sans réseau ni horloge : la réplication
//! n'avance que lorsqu'on le demande, le retard est donc reproductible.

use std::collections::HashMap;

/// Un nœud qu'on peut lire. Sa position dit jusqu'où il a appliqué le journal.
pub trait ReadNode {
    fn position(&self) -> usize;
    fn get(&self, key: &str) -> Option<&str>;
}

// #region replication
#[derive(Default)]
pub struct Primary {
    log: Vec<(String, String)>,
    data: HashMap<String, String>,
}

impl Primary {
    /// Répond dès que l'écriture est locale, sans attendre les réplicas.
    pub fn write(&mut self, key: &str, value: &str) -> usize {
        self.log.push((key.into(), value.into()));
        self.data.insert(key.into(), value.into());
        self.log.len()
    }
}

#[derive(Default)]
pub struct Replica {
    position: usize,
    data: HashMap<String, String>,
}

impl Replica {
    /// Rejoue le journal dans l'ordre. Entre deux appels, le réplica est en retard.
    pub fn catch_up(&mut self, primary: &Primary) {
        self.data
            .extend(primary.log[self.position..].iter().cloned());
        self.position = primary.log.len();
    }
}
// #endregion replication

impl ReadNode for Primary {
    fn position(&self) -> usize {
        self.log.len()
    }
    fn get(&self, key: &str) -> Option<&str> {
        self.data.get(key).map(String::as_str)
    }
}

impl ReadNode for Replica {
    fn position(&self) -> usize {
        self.position
    }
    fn get(&self, key: &str) -> Option<&str> {
        self.data.get(key).map(String::as_str)
    }
}

// #region session
#[derive(Default)]
pub struct Session {
    /// Position que tout nœud lu par cette session doit avoir atteinte.
    seen: usize,
}

impl Session {
    pub fn write(&mut self, primary: &mut Primary, key: &str, value: &str) {
        self.seen = primary.write(key, value); // « read your writes »
    }

    /// `replica` est le nœud choisi par le répartiteur de charge.
    pub fn read<'a>(
        &mut self,
        primary: &'a Primary,
        replica: &'a Replica,
        key: &str,
    ) -> Option<&'a str> {
        let node: &dyn ReadNode = if replica.position() >= self.seen {
            replica
        } else {
            primary
        };
        self.seen = self.seen.max(node.position()); // lectures monotones
        node.get(key)
    }
}
// #endregion session

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn une_lecture_sur_le_replica_est_perimee_puis_converge() {
        let (mut primary, mut replica) = (Primary::default(), Replica::default());
        primary.write("order-42", "en attente");
        replica.catch_up(&primary);

        primary.write("order-42", "payée");
        assert_eq!(replica.get("order-42"), Some("en attente"));

        replica.catch_up(&primary);
        assert_eq!(replica.get("order-42"), Some("payée"));
    }

    #[test]
    fn la_session_relit_sa_propre_ecriture() {
        let (mut primary, replica) = (Primary::default(), Replica::default());
        let mut buyer = Session::default();
        buyer.write(&mut primary, "order-42", "payée");

        assert_eq!(replica.get("order-42"), None);
        assert_eq!(buyer.read(&primary, &replica, "order-42"), Some("payée"));
    }

    #[test]
    fn la_garantie_vaut_pour_la_session_pas_pour_les_autres() {
        let (mut primary, replica) = (Primary::default(), Replica::default());
        let (mut buyer, mut support) = (Session::default(), Session::default());
        buyer.write(&mut primary, "order-42", "payée");

        assert_eq!(support.read(&primary, &replica, "order-42"), None);
    }

    #[test]
    fn une_session_ne_recule_pas_en_changeant_de_replica() {
        let mut primary = Primary::default();
        let (mut fresh, late) = (Replica::default(), Replica::default());
        primary.write("order-42", "payée");
        fresh.catch_up(&primary);

        let mut support = Session::default();
        assert_eq!(support.read(&primary, &fresh, "order-42"), Some("payée"));
        assert_eq!(late.get("order-42"), None);
        assert_eq!(support.read(&primary, &late, "order-42"), Some("payée"));
    }
}
