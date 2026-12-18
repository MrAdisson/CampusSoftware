// Généré depuis la fiche system/ops/external-configuration (bloc « config.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Config = { paymentsApiUrl: string; paymentTimeoutMs: number; newCheckout: boolean };

/** Lit la configuration une seule fois, et refuse de démarrer si elle est fausse. */
export function loadConfig(env: Record<string, string | undefined>): Config {
  const errors: string[] = [];

  const paymentsApiUrl = env.PAYMENTS_API_URL ?? "";
  if (!URL.canParse(paymentsApiUrl)) errors.push("PAYMENTS_API_URL doit être une adresse");

  const paymentTimeoutMs = Number(env.PAYMENT_TIMEOUT_MS ?? "3000");
  if (!Number.isInteger(paymentTimeoutMs) || paymentTimeoutMs <= 0) {
    errors.push("PAYMENT_TIMEOUT_MS doit être un entier positif");
  }

  const flag = env.NEW_CHECKOUT ?? "false";
  if (flag !== "true" && flag !== "false") errors.push("NEW_CHECKOUT doit valoir true ou false");

  if (errors.length > 0) throw new Error(`Configuration invalide : ${errors.join(" ; ")}`);
  return { paymentsApiUrl, paymentTimeoutMs, newCheckout: flag === "true" };
}
