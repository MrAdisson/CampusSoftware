// Généré depuis la fiche ai/architecture/model-routing (bloc « receipts.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
#[derive(Debug, Clone, PartialEq)]
pub struct Receipt {
    pub lines: Vec<u32>, // en centimes
    pub total: u32,
}

impl Receipt {
    /// Le contrôle ne demande rien à un modèle : c'est ce qui rend la cascade sûre.
    pub fn is_consistent(&self) -> bool {
        !self.lines.is_empty()
            && self.lines.iter().map(|&line| u64::from(line)).sum::<u64>() == u64::from(self.total)
    }
}

pub trait Reader {
    /// `None` : le modèle est en panne, ou sa réponse n'est pas lisible.
    fn read(&self, photo: &[u8]) -> Option<Receipt>;
}

#[derive(Debug, PartialEq)]
pub enum Outcome {
    /// `level` : 0 pour le modèle le moins cher. À compter, chaque jour.
    Read {
        receipt: Receipt,
        level: usize,
    },
    NeedsPerson,
}

/// `readers` : du moins cher au plus cher.
pub fn read_receipt(photo: &[u8], readers: &[&dyn Reader]) -> Outcome {
    for (level, reader) in readers.iter().enumerate() {
        if let Some(receipt) = reader.read(photo).filter(Receipt::is_consistent) {
            return Outcome::Read { receipt, level };
        }
    }
    Outcome::NeedsPerson
}
