// Généré depuis la fiche system/resilience/retry (bloc « retry.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type RetryOptions = {
  maxAttempts: number;
  baseMs: number;
  maxDelayMs: number;
  isRetryable: (error: unknown) => boolean;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
};

export async function retry<T>(call: () => Promise<T>, o: RetryOptions): Promise<T> {
  const sleep = o.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const random = o.random ?? Math.random;
  for (let attempt = 0; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (!o.isRetryable(error) || attempt + 1 >= o.maxAttempts) throw error;
      const cap = Math.min(o.maxDelayMs, o.baseMs * 2 ** attempt);
      await sleep(Math.floor(random() * cap)); // Full Jitter : entre 0 et le plafond
    }
  }
}
