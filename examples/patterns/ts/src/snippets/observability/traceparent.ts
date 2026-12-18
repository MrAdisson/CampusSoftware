// Généré depuis la fiche system/ops/observability (bloc « traceparent.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
const FORMAT = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/;
const allZeros = /^0+$/;

const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");

/** L'en-tête à envoyer au service suivant : la même trace, une nouvelle étape. */
export function nextTraceparent(incoming: string | null): string {
  const [, traceId = "", parentId = "", flags = ""] = incoming?.match(FORMAT) ?? [];
  const isValid = traceId !== "" && !allZeros.test(traceId) && !allZeros.test(parentId);
  if (!isValid) return `00-${randomHex(16)}-${randomHex(8)}-01`; // la norme demande d'ignorer un en-tête invalide
  return `00-${traceId}-${randomHex(8)}-${flags}`;
}
