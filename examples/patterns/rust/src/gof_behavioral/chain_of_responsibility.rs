//! Chain of Responsibility · Billetterie : qui décide d'un remboursement ?
//! Chaque maillon traite la demande (`Some`), ou la transmet (`None`).

use std::cell::RefCell;
use std::collections::HashSet;

pub struct RefundRequest {
    pub order_id: String,
    pub amount_cents: u64,
    /// Négatif si l'événement est déjà passé.
    pub days_before_event: i32,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Decision {
    pub by: String,
    pub approved: bool,
}

impl Decision {
    pub fn new(by: &str, approved: bool) -> Self {
        Self {
            by: by.into(),
            approved,
        }
    }
}

// #region chain
pub trait RefundHandler {
    /// `None` veut dire « pas pour moi, au suivant ».
    fn handle(&self, request: &RefundRequest) -> Option<Decision>;
}

pub struct PastEvent;

impl RefundHandler for PastEvent {
    fn handle(&self, request: &RefundRequest) -> Option<Decision> {
        // Traiter n'est pas accepter : ce maillon décide, et il refuse.
        (request.days_before_event < 0).then(|| Decision::new("règlement", false))
    }
}

pub struct UpTo {
    pub limit_cents: u64,
    pub by: &'static str,
}

impl RefundHandler for UpTo {
    fn handle(&self, request: &RefundRequest) -> Option<Decision> {
        (request.amount_cents <= self.limit_cents).then(|| Decision::new(self.by, true))
    }
}

/// Les maillons ne se connaissent pas : c'est la liste qui fixe l'ordre.
/// `find_map` s'arrête au premier `Some`.
pub fn first_of(handlers: &[Box<dyn RefundHandler>], request: &RefundRequest) -> Option<Decision> {
    handlers.iter().find_map(|handler| handler.handle(request))
}

pub fn refund_desk() -> Vec<Box<dyn RefundHandler>> {
    vec![
        Box::new(PastEvent),
        Box::new(UpTo {
            limit_cents: 5_000,
            by: "automatique",
        }),
        Box::new(UpTo {
            limit_cents: 20_000,
            by: "support",
        }),
    ]
}
// #endregion chain

// #region middleware
/// Le reste de la chaîne, vu par un maillon.
pub type Next<'a> = &'a dyn Fn(&RefundRequest) -> Option<Decision>;

pub trait Middleware {
    fn handle(&self, request: &RefundRequest, next: Next) -> Option<Decision>;
}

/// Agit avant ET après, et transmet toujours.
#[derive(Default)]
pub struct Audit {
    pub log: RefCell<Vec<String>>,
}

impl Middleware for Audit {
    fn handle(&self, request: &RefundRequest, next: Next) -> Option<Decision> {
        self.log
            .borrow_mut()
            .push(format!("→ {}", request.order_id));
        let decision = next(request);
        let by = decision.as_ref().map_or("personne", |d| &d.by);
        self.log.borrow_mut().push(format!("← {by}"));
        decision
    }
}

/// Transmet, ou coupe la chaîne en n'appelant pas `next`.
#[derive(Default)]
pub struct RejectDuplicates {
    seen: RefCell<HashSet<String>>,
}

impl Middleware for RejectDuplicates {
    fn handle(&self, request: &RefundRequest, next: Next) -> Option<Decision> {
        if !self.seen.borrow_mut().insert(request.order_id.clone()) {
            return Some(Decision::new("doublon", false));
        }
        next(request)
    }
}

/// Le premier de la liste est le plus à l'extérieur ; `last` est au bout.
pub fn run(
    middlewares: &[&dyn Middleware],
    last: Next,
    request: &RefundRequest,
) -> Option<Decision> {
    match middlewares {
        [first, rest @ ..] => first.handle(request, &|r| run(rest, last, r)),
        [] => last(request),
    }
}
// #endregion middleware

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::rc::Rc;

    fn request(amount_cents: u64, days_before_event: i32) -> RefundRequest {
        RefundRequest {
            order_id: "o-1".into(),
            amount_cents,
            days_before_event,
        }
    }

    fn decide(request: &RefundRequest) -> Option<Decision> {
        first_of(&refund_desk(), request)
    }

    fn up_to(limit_cents: u64, by: &'static str) -> Box<dyn RefundHandler> {
        Box::new(UpTo { limit_cents, by })
    }

    /// Maillon espion : compte ses appels et transmet toujours.
    struct Spy(Rc<Cell<u32>>);

    impl RefundHandler for Spy {
        fn handle(&self, _: &RefundRequest) -> Option<Decision> {
            self.0.set(self.0.get() + 1);
            None
        }
    }

    #[test]
    fn un_seul_maillon_traite_la_demande() {
        assert_eq!(
            decide(&request(3_000, 30)),
            Some(Decision::new("automatique", true))
        );
        assert_eq!(
            decide(&request(15_000, 30)),
            Some(Decision::new("support", true))
        );
    }

    #[test]
    fn un_maillon_peut_traiter_en_refusant_et_l_ordre_lui_donne_la_priorite() {
        assert_eq!(
            decide(&request(3_000, -1)),
            Some(Decision::new("règlement", false))
        );
    }

    #[test]
    fn une_demande_que_personne_ne_traite_ressort_sans_decision() {
        assert_eq!(decide(&request(150_000, 30)), None);
    }

    #[test]
    fn les_maillons_apres_celui_qui_decide_ne_sont_pas_appeles() {
        let calls = Rc::new(Cell::new(0));
        let chain = [up_to(5_000, "automatique"), Box::new(Spy(calls.clone()))];
        first_of(&chain, &request(3_000, 30));
        assert_eq!(calls.get(), 0);
        first_of(&chain, &request(6_000, 30));
        assert_eq!(calls.get(), 1);
    }

    #[test]
    fn un_maillon_large_place_trop_tot_masque_les_suivants() {
        let wrong_order = [up_to(20_000, "support"), up_to(5_000, "automatique")];
        assert_eq!(
            first_of(&wrong_order, &request(3_000, 30)),
            Some(Decision::new("support", true))
        );
    }

    #[test]
    fn un_dernier_recours_garantit_une_reponse() {
        let decision =
            decide(&request(150_000, 30)).unwrap_or_else(|| Decision::new("responsable", false));
        assert_eq!(decision.by, "responsable");
    }

    #[test]
    fn un_middleware_coupe_la_chaine_en_n_appelant_pas_next() {
        let calls = Cell::new(0);
        let last = |r: &RefundRequest| {
            calls.set(calls.get() + 1);
            decide(r)
        };
        let duplicates = RejectDuplicates::default();
        run(&[&duplicates], &last, &request(3_000, 30));
        assert_eq!(
            run(&[&duplicates], &last, &request(3_000, 30)),
            Some(Decision::new("doublon", false))
        );
        assert_eq!(calls.get(), 1);
    }

    #[test]
    fn l_ordre_compte_l_audit_place_apres_le_controle_ne_voit_pas_les_doublons() {
        let (outside, inside) = (Audit::default(), Audit::default());
        let (seen_a, seen_b) = (RejectDuplicates::default(), RejectDuplicates::default());
        for _ in 0..2 {
            run(&[&outside, &seen_a], &decide, &request(3_000, 30));
            run(&[&seen_b, &inside], &decide, &request(3_000, 30));
        }
        assert_eq!(
            *outside.log.borrow(),
            ["→ o-1", "← automatique", "→ o-1", "← doublon"]
        );
        assert_eq!(*inside.log.borrow(), ["→ o-1", "← automatique"]);
    }
}
