// Généré depuis la fiche patterns/idioms-rust/from-into (bloc « run_import.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
use std::num::{ParseFloatError, ParseIntError};

use super::from_into_effort::{Effort, EffortError};

#[derive(Debug, PartialEq)]
pub struct Run {
    pub name: String,
    pub km: f64,
    pub effort: Effort,
}

impl Run {
    pub fn new(name: impl Into<String>, km: f64, effort: Effort) -> Self {
        Run {
            name: name.into(), // accepte &str comme String
            km,
            effort,
        }
    }
}

#[derive(Debug, PartialEq)]
pub enum ImportError {
    MissingField,
    Distance(ParseFloatError),
    EffortNotANumber(ParseIntError),
    EffortOutOfRange(EffortError),
}

impl From<ParseFloatError> for ImportError {
    fn from(e: ParseFloatError) -> Self {
        ImportError::Distance(e)
    }
}

impl From<ParseIntError> for ImportError {
    fn from(e: ParseIntError) -> Self {
        ImportError::EffortNotANumber(e)
    }
}

impl From<EffortError> for ImportError {
    fn from(e: EffortError) -> Self {
        ImportError::EffortOutOfRange(e)
    }
}

/// Lit une ligne « Sortie du dimanche;12.5;7 ».
pub fn parse_run(line: &str) -> Result<Run, ImportError> {
    let mut fields = line.split(';');
    let mut next = || fields.next().ok_or(ImportError::MissingField);
    let name = next()?;
    let km: f64 = next()?.trim().parse()?; // ParseFloatError → ImportError
    let effort: Effort = next()?.trim().parse::<u8>()?.try_into()?; // deux erreurs possibles
    Ok(Run::new(name, km, effort))
}
