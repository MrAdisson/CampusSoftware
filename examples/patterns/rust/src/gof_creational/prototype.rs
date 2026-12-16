//! Prototype · Billetterie : dupliquer un événement existant pour créer la date suivante.
//! En Rust, le pattern est dans le langage : le trait `Clone`.

// #region prototype
#[derive(Debug, Clone, PartialEq)]
pub struct PriceTier {
    pub name: String,
    pub price: u64, // centimes
}

/// `derive(Clone)` écrit `clone()` champ par champ. Les `Vec` et les `String`
/// sont possédés, donc dupliqués : la copie est indépendante de l'original.
#[derive(Debug, Clone, PartialEq)]
pub struct TourDate {
    pub city: String,
    pub date: String,
    pub capacity: u32,
    pub tiers: Vec<PriceTier>,
    pub tags: Vec<String>,
}

impl TourDate {
    /// Copie du modèle, puis changements : la syntaxe `..` reprend les autres champs.
    pub fn next(&self, city: &str, date: &str, capacity: u32) -> TourDate {
        TourDate {
            city: city.into(),
            date: date.into(),
            capacity,
            ..self.clone()
        }
    }
}

// Partager des données modifiables entre deux copies demanderait de l'écrire
// explicitement (Rc<RefCell<…>>) : le bug de la copie superficielle ne peut pas
// arriver par accident.
// #endregion prototype

#[cfg(test)]
mod tests {
    use super::*;

    fn paris() -> TourDate {
        TourDate {
            city: "Paris".into(),
            date: "2027-06-21".into(),
            capacity: 1200,
            tiers: vec![PriceTier {
                name: "standard".into(),
                price: 4500,
            }],
            tags: vec!["jazz".into()],
        }
    }

    #[test]
    fn la_copie_est_independante() {
        let original = paris();
        let mut lyon = original.next("Lyon", "2027-07-02", 800);
        lyon.tiers[0].price = 3900;
        lyon.tags.push("plein air".into());
        assert_eq!(original.tiers[0].price, 4500);
        assert_eq!(original.tags, ["jazz"]);
        assert_eq!(lyon.capacity, 800);
    }
}
