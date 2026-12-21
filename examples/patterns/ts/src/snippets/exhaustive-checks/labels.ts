// Généré depuis la fiche patterns/idioms-ts/exhaustive-checks (bloc « labels.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { ParcelStatus } from "./parcel";

export const LABELS: Record<ParcelStatus, string> = {
  preparing: "En préparation",
  "in-transit": "En transit",
  "at-pickup-point": "Au point relais",
  delivered: "Livré",
  returned: "Retourné à l'expéditeur",
};
