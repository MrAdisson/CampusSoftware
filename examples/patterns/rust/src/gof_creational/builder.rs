//! Builder · Billetterie : créer la fiche d'un événement (lieu, date, capacité, tarifs…).
//! En Rust, pas de surcharge ni de paramètres par défaut : le Builder est un idiome courant.

#[derive(Debug, Clone, PartialEq)]
pub struct PriceTier {
    pub name: String,
    pub price: u64, // centimes
}

#[derive(Debug, PartialEq)]
pub enum InvalidEvent {
    Missing(&'static str),
    ZeroCapacity,
    NoTier,
}

// #region builder
#[derive(Debug)]
pub struct EventListing {
    pub title: String,
    pub venue: String,
    pub starts_at: String, // ISO 8601, pour rester sans dépendance
    pub capacity: u32,
    pub tiers: Vec<PriceTier>,
    pub min_age: u8,
    pub tags: Vec<String>,
}

impl EventListing {
    pub fn builder(title: impl Into<String>) -> EventBuilder {
        EventBuilder {
            title: title.into(),
            ..EventBuilder::default()
        }
    }
}

#[derive(Default)]
pub struct EventBuilder {
    title: String,
    venue: Option<String>,
    starts_at: Option<String>,
    capacity: Option<u32>,
    tiers: Vec<PriceTier>,
    min_age: u8,
    tags: Vec<String>,
}

impl EventBuilder {
    pub fn at(mut self, venue: impl Into<String>) -> Self {
        self.venue = Some(venue.into());
        self
    }
    pub fn on(mut self, starts_at: impl Into<String>) -> Self {
        self.starts_at = Some(starts_at.into());
        self
    }
    pub fn seats(mut self, capacity: u32) -> Self {
        self.capacity = Some(capacity);
        self
    }
    pub fn tier(mut self, name: impl Into<String>, price: u64) -> Self {
        self.tiers.push(PriceTier {
            name: name.into(),
            price,
        });
        self
    }
    pub fn adults_only(mut self) -> Self {
        self.min_age = 18;
        self
    }

    /// `build` consomme le builder et rend un `Result` : un événement invalide n'existe pas.
    pub fn build(self) -> Result<EventListing, InvalidEvent> {
        let venue = self.venue.ok_or(InvalidEvent::Missing("lieu"))?;
        let starts_at = self.starts_at.ok_or(InvalidEvent::Missing("date"))?;
        let capacity = self.capacity.ok_or(InvalidEvent::Missing("capacité"))?;
        if capacity == 0 {
            return Err(InvalidEvent::ZeroCapacity);
        }
        if self.tiers.is_empty() {
            return Err(InvalidEvent::NoTier);
        }
        Ok(EventListing {
            title: self.title,
            venue,
            starts_at,
            capacity,
            tiers: self.tiers,
            min_age: self.min_age,
            tags: self.tags,
        })
    }
}
// #endregion builder

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn construit_pas_a_pas() {
        let event = EventListing::builder("Jazz à la Villette")
            .at("Grande Halle")
            .on("2027-06-21T20:00:00Z")
            .seats(300)
            .tier("standard", 4500)
            .tier("prévente", 3600)
            .build()
            .unwrap();
        assert_eq!(event.tiers.len(), 2);
        assert_eq!(event.min_age, 0);
    }

    #[test]
    fn refuse_un_objet_invalide() {
        let no_venue = EventListing::builder("Sans lieu")
            .on("2027-06-21T20:00:00Z")
            .seats(10)
            .tier("standard", 1000)
            .build();
        assert_eq!(no_venue.err(), Some(InvalidEvent::Missing("lieu")));
        let no_tier = EventListing::builder("Sans tarif")
            .at("Salle")
            .on("2027-06-21T20:00:00Z")
            .seats(10)
            .build();
        assert_eq!(no_tier.err(), Some(InvalidEvent::NoTier));
    }

    #[test]
    fn etape_conditionnelle() {
        let mut builder = EventListing::builder("Stand-up")
            .at("Cave")
            .on("2027-06-21T22:00:00Z")
            .seats(80)
            .tier("standard", 2000);
        let late_show = true;
        if late_show {
            builder = builder.adults_only();
        }
        assert_eq!(builder.build().unwrap().min_age, 18);
    }
}
