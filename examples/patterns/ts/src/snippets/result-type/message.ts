// Généré depuis la fiche patterns/modern/result-type (bloc « message.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { GiftCardError, Result } from "./gift-card";

export function message(result: Result<number, GiftCardError>): string {
  if (result.ok) return `Payé. Il reste ${euros(result.value)} sur la carte.`;
  const { error } = result; // sans le test ci-dessus, cette ligne ne compile pas
  switch (error.kind) {
    case "unknown-code":
      return "Ce code n'existe pas.";
    case "expired":
      return `Cette carte a expiré le ${error.on}.`;
    case "insufficient-balance":
      return `Il manque ${euros(error.missing)}.`;
  }
}

const euros = (cents: number) => `${(cents / 100).toFixed(2)} €`;
