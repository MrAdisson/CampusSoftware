// Généré depuis la fiche ai/rag/rag (bloc « vector-index.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Passage = { title: string; text: string; audience: "public" | "staff" };
export type Found = { passage: Passage; score: number };
export type Embed = (text: string) => Promise<number[]>;

export interface Index {
  search(question: string, audiences: Passage["audience"][], limit: number): Promise<Found[]>;
}

/** 1 : même direction, donc sens proche. 0 : aucun rapport. */
export function similarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, x, i) => sum + x * b[i]!, 0);
  return dot / (Math.hypot(...a) * Math.hypot(...b));
}

export async function buildIndex(passages: Passage[], embed: Embed): Promise<Index> {
  const entries = await Promise.all(
    passages.map(async (passage) => ({ passage, vector: await embed(passage.text) })),
  );
  return {
    async search(question, audiences, limit) {
      const target = await embed(question);
      return entries
        .filter((e) => audiences.includes(e.passage.audience)) // les droits d'abord
        .map((e) => ({ passage: e.passage, score: similarity(target, e.vector) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
    },
  };
}
