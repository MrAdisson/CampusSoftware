// Généré depuis la fiche patterns/idioms-ts/exhaustive-checks (bloc « parcel.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type ParcelStatus =
  | "preparing"
  | "in-transit"
  | "at-pickup-point"
  | "delivered"
  | "returned";

export function canChangeAddress(status: ParcelStatus): boolean {
  switch (status) {
    case "preparing":
      return true;
    case "in-transit":
    case "at-pickup-point":
    case "delivered":
    case "returned":
      return false;
    default:
      return assertNever(status);
  }
}

/** N'accepte aucune valeur : l'appel ne compile que si tous les cas sont traités. */
export function assertNever(value: never): never {
  throw new Error(`cas non traité : ${JSON.stringify(value)}`);
}
