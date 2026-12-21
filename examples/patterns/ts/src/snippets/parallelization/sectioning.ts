// Généré depuis la fiche ai/agents/parallelization (bloc « sectioning.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Model = (prompt: string) => Promise<string>;

/** Lance le travail sur tous les éléments, mais jamais plus de `limit` à la fois. */
export async function inParallel<T, R>(
  items: readonly T[],
  work: (item: T) => Promise<R>,
  limit: number,
): Promise<PromiseSettledResult<R>[]> {
  const results = new Array<PromiseSettledResult<R>>(items.length);
  const queue = items.entries(); // partagée : chaque élément n'est pris qu'une fois

  async function worker() {
    for (const [index, item] of queue) {
      [results[index]] = await Promise.allSettled([work(item)]);
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results; // dans l'ordre des éléments, pas dans l'ordre d'arrivée
}

export async function reviewLease(lease: string, checks: string[], ask: Model, limit = 4) {
  const results = await inParallel(
    checks,
    (check) => ask(`Vérifie UN seul point de ce bail : ${check}\n<bail>${lease}</bail>`),
    limit,
  );
  const report = checks.map((check, i) => {
    const result = results[i]!;
    return { check, answer: result.status === 'fulfilled' ? result.value : null };
  });
  return { report, complete: report.every(({ answer }) => answer !== null) };
}
