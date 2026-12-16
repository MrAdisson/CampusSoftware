//! Interpreter · Billetterie : les règles de promotion sont des phrases d'un petit langage.
//! Par exemple : quantité >= 10 et catégorie = "or". Chaque phrase est un arbre d'expressions,
//! et « interpréter » l'arbre sur une commande répond vrai ou faux.

/// Le contexte : ce que les règles ont le droit de lire. Montants en centimes.
pub struct Order {
    pub quantity: u32,
    pub total_cents: u64,
    pub category: String,
}

// #region expressions
/// La grammaire, sous forme d'`enum` : une variante par règle de grammaire.
#[derive(Debug, Clone, PartialEq)]
pub enum Rule {
    // Expressions terminales : elles lisent la commande.
    AtLeast(Field, u64),
    CategoryIs(String),
    // Expressions composées : elles contiennent d'autres règles.
    And(Box<Rule>, Box<Rule>),
    Or(Box<Rule>, Box<Rule>),
    Not(Box<Rule>),
}

/// Liste fermée : un champ absent d'ici n'est pas lisible par une règle.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Field {
    Quantity,
    TotalCents,
}

impl Rule {
    pub fn interpret(&self, order: &Order) -> bool {
        match self {
            Rule::AtLeast(Field::Quantity, min) => u64::from(order.quantity) >= *min,
            Rule::AtLeast(Field::TotalCents, min) => order.total_cents >= *min,
            Rule::CategoryIs(category) => order.category == *category,
            Rule::And(left, right) => left.interpret(order) && right.interpret(order),
            Rule::Or(left, right) => left.interpret(order) || right.interpret(order),
            Rule::Not(rule) => !rule.interpret(order),
        }
    }

    pub fn and(self, other: Rule) -> Rule {
        Rule::And(Box::new(self), Box::new(other))
    }

    pub fn or(self, other: Rule) -> Rule {
        Rule::Or(Box::new(self), Box::new(other))
    }
}
// #endregion expressions

// #region client
pub struct Promo {
    pub percent: u8,
    pub rule: Rule,
}

/// quantité >= 10 et catégorie = "or"
pub fn gold_group() -> Rule {
    Rule::AtLeast(Field::Quantity, 10).and(Rule::CategoryIs("or".into()))
}

/// La meilleure remise applicable. Ajouter une promotion n'ajoute pas de code.
pub fn best_percent(promos: &[Promo], order: &Order) -> u8 {
    promos
        .iter()
        .filter(|promo| promo.rule.interpret(order))
        .map(|promo| promo.percent)
        .max()
        .unwrap_or(0)
}
// #endregion client

#[cfg(test)]
mod tests {
    use super::*;

    fn order(quantity: u32, total_cents: u64, category: &str) -> Order {
        Order {
            quantity,
            total_cents,
            category: category.into(),
        }
    }

    #[test]
    fn evalue_l_arbre_sur_une_commande() {
        assert!(gold_group().interpret(&order(12, 96000, "or")));
        assert!(!gold_group().interpret(&order(12, 60000, "argent")));
        assert!(!gold_group().interpret(&order(4, 96000, "or")));
    }

    #[test]
    fn une_regle_composee_s_utilise_comme_une_regle_simple() {
        let gold_or_big = gold_group().or(Rule::AtLeast(Field::TotalCents, 100_000));
        assert!(gold_or_big.interpret(&order(12, 96000, "or")));
        assert!(gold_or_big.interpret(&order(4, 120_000, "argent")));
        assert!(!gold_or_big.interpret(&order(12, 60000, "argent")));
        assert!(Rule::Not(Box::new(gold_or_big)).interpret(&order(12, 60000, "argent")));
    }

    #[test]
    fn choisit_la_meilleure_promotion_applicable() {
        let promos = [
            Promo {
                percent: 15,
                rule: gold_group(),
            },
            Promo {
                percent: 10,
                rule: Rule::AtLeast(Field::Quantity, 10),
            },
        ];
        assert_eq!(best_percent(&promos, &order(12, 96000, "or")), 15);
        assert_eq!(best_percent(&promos, &order(12, 60000, "argent")), 10);
        assert_eq!(best_percent(&promos, &order(4, 120_000, "argent")), 0);
    }
}
