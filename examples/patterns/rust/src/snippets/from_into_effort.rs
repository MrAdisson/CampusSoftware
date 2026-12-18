// Généré depuis la fiche patterns/idioms-rust/from-into (bloc « effort.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Effort(u8); // champ privé : on ne crée un Effort que par try_from

#[derive(Debug, PartialEq, Eq)]
pub struct EffortError(pub u8);

impl TryFrom<u8> for Effort {
    type Error = EffortError;

    fn try_from(value: u8) -> Result<Self, Self::Error> {
        if (1..=10).contains(&value) {
            Ok(Effort(value))
        } else {
            Err(EffortError(value))
        }
    }
}

impl From<Effort> for u8 {
    fn from(effort: Effort) -> u8 {
        effort.0 // dans ce sens, rien ne peut échouer
    }
}
