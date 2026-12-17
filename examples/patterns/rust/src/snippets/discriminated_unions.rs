// Généré depuis la fiche patterns/idioms-ts/discriminated-unions (bloc « room_search.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
pub enum RoomSearch {
    Idle,
    Loading,
    Success { rooms: Vec<String> },
    Failure { message: String },
}

pub fn describe(search: &RoomSearch) -> String {
    match search {
        RoomSearch::Idle => "Choisissez vos dates".into(),
        RoomSearch::Loading => "Recherche en cours…".into(),
        RoomSearch::Success { rooms } => format!("{} chambre(s) libre(s)", rooms.len()),
        RoomSearch::Failure { message } => format!("Recherche impossible : {message}"),
    }
}
