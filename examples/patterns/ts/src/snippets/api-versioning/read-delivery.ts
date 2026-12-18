// Généré depuis la fiche system/api/api-versioning (bloc « read-delivery.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Delivery = { id: string; status: "shipped" | "delivered" | "unknown" };

export function readDelivery(json: { id: string; status: string }): Delivery {
  const { id, status } = json; // les autres champs, connus ou non, sont ignorés
  const isKnown = status === "shipped" || status === "delivered";
  return { id, status: isKnown ? status : "unknown" }; // une valeur future ne plante pas l'écran
}
