//! Mediator · Billetterie : l'écran de choix des places.
//! Le filtre, le plan, le compteur et le bouton ne se connaissent pas. En Rust, ils ne gardent
//! pas non plus de référence vers le médiateur : ils lui **renvoient** un événement.
//!
//! Donner le médiateur en argument à un composant qu'il possède ne compile pas, car il faudrait
//! deux emprunts modifiables de l'écran en même temps :
//!
//! ```compile_fail,E0499
//! struct SeatMap;
//! impl SeatMap {
//!     fn click(&mut self, _screen: &mut Screen) {}
//! }
//! struct Screen {
//!     map: SeatMap,
//! }
//! impl Screen {
//!     fn click_seat(&mut self) {
//!         self.map.click(self);
//!     }
//! }
//! ```

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Category {
    Gold,
    Silver,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Seat {
    pub id: &'static str,
    pub category: Category,
    pub price_cents: u32,
}

// #region colleagues
/// Tout ce qu'un composant peut signaler. Il ne sait pas ce que cela va déclencher.
#[derive(Debug, PartialEq)]
pub enum ScreenEvent {
    CategoryChosen(Category),
    SelectionChanged,
    BookClicked,
}

pub struct CategoryFilter;

impl CategoryFilter {
    pub fn choose(&self, category: Category) -> ScreenEvent {
        ScreenEvent::CategoryChosen(category)
    }
}

pub struct SeatMap {
    seats: Vec<Seat>,
    category: Category,
    selection: Vec<Seat>,
}

impl SeatMap {
    pub fn new(seats: Vec<Seat>, category: Category) -> Self {
        Self {
            seats,
            category,
            selection: Vec::new(),
        }
    }

    pub fn visible(&self) -> impl Iterator<Item = &Seat> {
        self.seats.iter().filter(|s| s.category == self.category)
    }

    pub fn selection(&self) -> &[Seat] {
        &self.selection
    }

    /// Action de l'utilisateur : elle est signalée par la valeur renvoyée.
    pub fn click(&mut self, seat_id: &str) -> Option<ScreenEvent> {
        let seat = self.visible().find(|s| s.id == seat_id)?.clone();
        match self.selection.iter().position(|s| *s == seat) {
            Some(index) => {
                self.selection.remove(index);
            }
            None => self.selection.push(seat),
        }
        Some(ScreenEvent::SelectionChanged)
    }

    /// Ordre du médiateur : il ne renvoie pas d'événement.
    pub fn show(&mut self, category: Category) {
        self.category = category;
        self.selection.clear();
    }
}

#[derive(Default)]
pub struct Counter {
    pub count: usize,
    pub total_cents: u32,
}

impl Counter {
    pub fn show(&mut self, selection: &[Seat]) {
        self.count = selection.len();
        self.total_cents = selection.iter().map(|s| s.price_cents).sum();
    }
}

#[derive(Default)]
pub struct BookButton {
    pub enabled: bool,
}

impl BookButton {
    pub fn click(&self) -> Option<ScreenEvent> {
        self.enabled.then_some(ScreenEvent::BookClicked)
    }
}
// #endregion colleagues

// #region mediator
const MAX_SEATS: usize = 4;

/// Le médiateur **possède** ses composants. L'utilisateur agit à travers lui.
pub struct SeatPicker<F: FnMut(Vec<&'static str>)> {
    pub filter: CategoryFilter,
    pub map: SeatMap,
    pub counter: Counter,
    pub button: BookButton,
    on_book: F,
}

impl<F: FnMut(Vec<&'static str>)> SeatPicker<F> {
    pub fn new(seats: Vec<Seat>, on_book: F) -> Self {
        Self {
            filter: CategoryFilter,
            map: SeatMap::new(seats, Category::Gold),
            counter: Counter::default(),
            button: BookButton::default(),
            on_book,
        }
    }

    pub fn choose_category(&mut self, category: Category) {
        let event = self.filter.choose(category);
        self.react(event);
    }

    pub fn click_seat(&mut self, seat_id: &str) {
        // L'emprunt de `self.map` se termine ici : `react` peut emprunter tout l'écran.
        if let Some(event) = self.map.click(seat_id) {
            self.react(event);
        }
    }

    pub fn click_book(&mut self) {
        if let Some(event) = self.button.click() {
            self.react(event);
        }
    }

    fn react(&mut self, event: ScreenEvent) {
        match event {
            ScreenEvent::CategoryChosen(category) => {
                self.map.show(category); // une réservation = une seule catégorie
                self.refresh();
            }
            ScreenEvent::SelectionChanged => self.refresh(),
            ScreenEvent::BookClicked => {
                (self.on_book)(self.map.selection().iter().map(|s| s.id).collect());
            }
        }
    }

    fn refresh(&mut self) {
        let selection = self.map.selection();
        self.counter.show(selection);
        self.button.enabled = (1..=MAX_SEATS).contains(&selection.len());
    }
}
// #endregion mediator

#[cfg(test)]
mod tests {
    use super::*;

    fn seats() -> Vec<Seat> {
        let seat = |id, category, price_cents| Seat {
            id,
            category,
            price_cents,
        };
        let gold = ["A1", "A2", "A3", "A4", "A5"].map(|id| seat(id, Category::Gold, 6000));
        let silver = ["B1", "B2"].map(|id| seat(id, Category::Silver, 3500));
        gold.into_iter().chain(silver).collect()
    }

    #[test]
    fn choisir_une_place_met_a_jour_le_compteur_et_le_bouton() {
        let mut screen = SeatPicker::new(seats(), |_| {});
        assert!(!screen.button.enabled);

        screen.click_seat("A1");
        screen.click_seat("A2");
        assert_eq!(screen.counter.count, 2);
        assert_eq!(screen.counter.total_cents, 12_000);
        assert!(screen.button.enabled);

        screen.click_seat("A1"); // un second clic retire la place
        assert_eq!(screen.counter.total_cents, 6000);
    }

    #[test]
    fn changer_de_categorie_agit_sur_le_plan_le_compteur_et_le_bouton() {
        let mut screen = SeatPicker::new(seats(), |_| {});
        screen.click_seat("A1");
        screen.choose_category(Category::Silver);
        let visible: Vec<_> = screen.map.visible().map(|s| s.id).collect();
        assert_eq!(visible, ["B1", "B2"]);
        assert_eq!(screen.counter.count, 0);
        assert!(!screen.button.enabled);
    }

    #[test]
    fn au_dela_de_4_places_le_bouton_se_desactive() {
        let mut screen = SeatPicker::new(seats(), |_| {});
        for id in ["A1", "A2", "A3", "A4"] {
            screen.click_seat(id);
        }
        assert!(screen.button.enabled);
        screen.click_seat("A5");
        assert!(!screen.button.enabled);
    }

    #[test]
    fn le_bouton_reserve_la_selection_sans_connaitre_le_plan() {
        let mut booked = Vec::new();
        let mut screen = SeatPicker::new(seats(), |ids| booked.push(ids));
        screen.click_book(); // désactivé : rien ne part
        screen.click_seat("A2");
        screen.click_book();
        assert_eq!(booked, [["A2"]]);
    }

    #[test]
    fn un_composant_se_teste_seul_sans_mediateur() {
        let chosen = CategoryFilter.choose(Category::Silver);
        assert_eq!(chosen, ScreenEvent::CategoryChosen(Category::Silver));

        let mut map = SeatMap::new(seats(), Category::Gold);
        assert_eq!(map.click("A1"), Some(ScreenEvent::SelectionChanged));
        assert_eq!(map.click("B1"), None); // place masquée
    }
}
