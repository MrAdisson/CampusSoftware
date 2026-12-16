//! State · Billetterie : une commande change de comportement selon son état.
//! en attente → payée → utilisée ; annuler donne « annulée » ou « remboursée ».

use std::marker::PhantomData;

// #region state
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum OrderState {
    Pending,
    Paid,
    Used,
    Cancelled,
    Refunded,
}

#[derive(Clone, Copy, Debug)]
pub enum Action {
    Pay,
    Cancel,
    Scan,
}

impl OrderState {
    /// Le couple (état, action) décide de la suite. Tout le cycle de vie est ici.
    pub fn next(self, action: Action) -> Result<Self, String> {
        use OrderState::*;
        match (self, action) {
            (Pending, Action::Pay) => Ok(Paid),
            (Pending, Action::Cancel) => Ok(Cancelled),
            (Paid, Action::Cancel) => Ok(Refunded), // annuler une commande payée = rembourser
            (Paid, Action::Scan) => Ok(Used),
            (state, action) => Err(format!("{action:?} impossible : commande {state:?}")),
        }
    }
}

/// Le contexte : il garde l'état courant et le remplace quand la transition est permise.
pub struct Order {
    pub state: OrderState,
}

impl Order {
    pub fn apply(&mut self, action: Action) -> Result<(), String> {
        self.state = self.state.next(action)?; // un refus ne change pas l'état
        Ok(())
    }
}
// #endregion state

pub struct Pending;
pub struct Paid;
pub struct Used;

// #region typestate
/// Variante : l'état est dans le TYPE. Une action interdite n'existe pas, donc ne compile pas.
///
/// ```
/// use campus_patterns::gof_behavioral::state::TypedOrder;
/// TypedOrder::new("o-42").pay().scan(); // en attente → payée → utilisée
/// ```
///
/// ```compile_fail
/// use campus_patterns::gof_behavioral::state::TypedOrder;
/// TypedOrder::new("o-42").scan(); // pas de méthode `scan` sur une commande non payée
/// ```
pub struct TypedOrder<State> {
    pub id: String,
    _state: PhantomData<State>,
}

impl TypedOrder<Pending> {
    pub fn new(id: &str) -> Self {
        TypedOrder {
            id: id.into(),
            _state: PhantomData,
        }
    }

    /// `self` est consommé : l'ancienne commande « en attente » n'est plus utilisable.
    pub fn pay(self) -> TypedOrder<Paid> {
        TypedOrder {
            id: self.id,
            _state: PhantomData,
        }
    }
}

impl TypedOrder<Paid> {
    pub fn scan(self) -> TypedOrder<Used> {
        TypedOrder {
            id: self.id,
            _state: PhantomData,
        }
    }
}
// #endregion typestate

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn la_meme_action_fait_des_choses_differentes_selon_l_etat() {
        let mut paid = Order {
            state: OrderState::Paid,
        };
        paid.apply(Action::Cancel).unwrap();
        assert_eq!(paid.state, OrderState::Refunded);

        let mut pending = Order {
            state: OrderState::Pending,
        };
        pending.apply(Action::Cancel).unwrap();
        assert_eq!(pending.state, OrderState::Cancelled);
    }

    #[test]
    fn les_transitions_interdites_sont_refusees() {
        let mut order = Order {
            state: OrderState::Pending,
        };
        assert_eq!(
            order.apply(Action::Scan).unwrap_err(),
            "Scan impossible : commande Pending"
        );
        assert_eq!(order.state, OrderState::Pending);
        order.apply(Action::Pay).unwrap();
        order.apply(Action::Scan).unwrap();
        assert_eq!(order.state, OrderState::Used);
    }

    #[test]
    fn typestate_le_parcours_permis_compile() {
        let used: TypedOrder<Used> = TypedOrder::new("o-42").pay().scan();
        assert_eq!(used.id, "o-42");
    }
}
