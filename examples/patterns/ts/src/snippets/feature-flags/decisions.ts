// Généré depuis la fiche system/ops/feature-flags (bloc « decisions.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { type Flags, isOn } from "./flags";

/** Les décisions de l'application. Le reste du code ne connaît pas les drapeaux. */
export function decisions(flags: Flags, customerId: string) {
  return {
    offerExpressDelivery: (postcode: string) =>
      isOn(flags, "express-delivery", customerId) && postcode.startsWith("75"),
    suggestProducts: () => isOn(flags, "product-suggestions", customerId),
  };
}
