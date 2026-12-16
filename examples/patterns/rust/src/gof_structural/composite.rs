//! Composite · Billetterie : un plan de salle est un arbre (salle → zones → rangs → sièges).
//! En Rust, l'arbre se décrit le plus souvent par un `enum` récursif.

// #region composite
/// Feuille ou groupe : une seule énumération, parcourue récursivement.
pub enum Area {
    Seat { label: String, booked: bool },
    Section { name: String, children: Vec<Area> },
}

impl Area {
    pub fn capacity(&self) -> usize {
        match self {
            Area::Seat { .. } => 1,
            Area::Section { children, .. } => children.iter().map(Area::capacity).sum(),
        }
    }

    pub fn available(&self) -> usize {
        match self {
            Area::Seat { booked, .. } => usize::from(!booked),
            Area::Section { children, .. } => children.iter().map(Area::available).sum(),
        }
    }
}
// #endregion composite

// #region dyn
/// Variante « ouverte » : un trait, quand d'autres crates doivent ajouter leurs propres nœuds.
pub trait Node {
    fn capacity(&self) -> usize;
}

pub struct Group(pub Vec<Box<dyn Node>>);

impl Node for Group {
    fn capacity(&self) -> usize {
        self.0.iter().map(|child| child.capacity()).sum()
    }
}
// #endregion dyn

#[cfg(test)]
mod tests {
    use super::*;

    fn seat(label: &str, booked: bool) -> Area {
        Area::Seat {
            label: label.into(),
            booked,
        }
    }

    fn row(name: &str, size: usize, booked: usize) -> Area {
        Area::Section {
            name: format!("Rang {name}"),
            children: (0..size)
                .map(|i| seat(&format!("{name}{}", i + 1), i < booked))
                .collect(),
        }
    }

    #[test]
    fn les_operations_se_propagent_recursivement() {
        let hall = Area::Section {
            name: "Salle".into(),
            children: vec![
                Area::Section {
                    name: "Fosse".into(),
                    children: vec![row("A", 10, 10), row("B", 10, 5)],
                },
                Area::Section {
                    name: "Balcon".into(),
                    children: vec![row("M", 8, 0), seat("PMR-1", false)],
                },
            ],
        };
        assert_eq!(hall.capacity(), 29);
        assert_eq!(hall.available(), 14);
        assert_eq!(seat("X", true).available(), 0);
    }

    #[test]
    fn variante_par_trait() {
        struct Chair;
        impl Node for Chair {
            fn capacity(&self) -> usize {
                1
            }
        }
        let group = Group(vec![
            Box::new(Chair),
            Box::new(Group(vec![Box::new(Chair)])),
        ]);
        assert_eq!(group.capacity(), 2);
    }
}
