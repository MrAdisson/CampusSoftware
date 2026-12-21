// Généré depuis la fiche system/ops/feature-flags (bloc « registry.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type FlagRecord = { owner: string; purpose: string; removeBy?: string };

export const registry: Record<string, FlagRecord> = {
  "express-delivery": {
    owner: "équipe livraison",
    purpose: "Ouvrir le créneau en deux heures, d'abord à Paris",
    removeBy: "2027-03-31",
  },
  "product-suggestions": {
    owner: "équipe accueil",
    purpose: "À couper sous forte charge : les suggestions coûtent cher à calculer",
  }, // exploitation : pas de date de fin
};

/** Les drapeaux qui ont dépassé leur date. Un test exige que la liste soit vide. */
export function overdue(records: Record<string, FlagRecord>, today: string): string[] {
  return Object.entries(records)
    .filter(([, flag]) => flag.removeBy !== undefined && flag.removeBy < today)
    .map(([name]) => name);
}
