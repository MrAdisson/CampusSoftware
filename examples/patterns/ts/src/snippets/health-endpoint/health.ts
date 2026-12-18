// Généré depuis la fiche system/resilience/health-endpoint (bloc « health.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Check = { name: string; critical: boolean; run: () => Promise<void> };

const withTimeout = (work: Promise<void>, ms: number) =>
  Promise.race([work, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);

/** Vivante ? Le processus répond : on ne regarde rien d'autre. */
export const live = (): Response => new Response("ok");

/** Prête ? Les dépendances indispensables répondent, chacune avec son propre délai. */
export async function ready(checks: Check[], timeoutMs = 300): Promise<Response> {
  const results = await Promise.all(
    checks.map(async ({ name, critical, run }) => {
      const ok = await withTimeout(run(), timeoutMs).then(() => true, () => false);
      return { name, critical, ok };
    }),
  );
  const isReady = results.every((r) => r.ok || !r.critical); // une dépendance facultative ne bloque pas
  const body = Object.fromEntries(results.map((r) => [r.name, r.ok ? "up" : "down"]));
  return Response.json(body, { status: isReady ? 200 : 503 });
}
