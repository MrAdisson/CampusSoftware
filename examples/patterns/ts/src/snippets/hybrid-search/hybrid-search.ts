// Généré depuis la fiche ai/rag/hybrid-search (bloc « hybrid-search.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
/** Rend les identifiants des documents, le meilleur en premier. */
export type Search = (question: string, limit: number) => Promise<string[]>;

export function fuseRanks(rankings: string[][], k = 60): string[] {
  const points = new Map<string, number>();
  for (const ranking of rankings) {
    // Set : un document trouvé deux fois dans la même liste ne compte qu'une fois
    [...new Set(ranking)].forEach((id, index) => {
      points.set(id, (points.get(id) ?? 0) + 1 / (k + index + 1));
    });
  }
  return [...points].sort(([, a], [, b]) => b - a).map(([id]) => id);
}

export async function hybridSearch(
  question: string,
  searches: Search[],
  { limit = 5, window = 50, onFailure = (_: unknown) => {} } = {},
): Promise<string[]> {
  const results = await Promise.allSettled(searches.map((search) => search(question, window)));

  const rankings: string[][] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') rankings.push(result.value);
    else onFailure(result.reason); // à noter : la réponse sera moins bonne
  }
  if (rankings.length === 0) throw new Error('Aucune recherche ne répond');

  return fuseRanks(rankings).slice(0, limit);
}
