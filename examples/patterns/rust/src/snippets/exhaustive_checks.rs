// Généré depuis la fiche patterns/idioms-ts/exhaustive-checks (bloc « parcel.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ParcelStatus {
    Preparing,
    InTransit,
    AtPickupPoint,
    Delivered,
    Returned,
}

impl ParcelStatus {
    pub fn can_change_address(self) -> bool {
        match self {
            Self::Preparing => true,
            Self::InTransit | Self::AtPickupPoint | Self::Delivered | Self::Returned => false,
        }
    }
}
