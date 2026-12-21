// Généré depuis la fiche ai/agents/parallelization (bloc « voting.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { Model } from './sectioning';

export type Verdict = 'yes' | 'no' | 'unsure';

export async function vote(
  question: string,
  ask: Model,
  { voters = 3, needed = 2 } = {},
): Promise<Verdict> {
  const answers = await Promise.allSettled(Array.from({ length: voters }, () => ask(question)));

  let yes = 0;
  let unknown = 0; // en panne, ou réponse illisible : ce n'est pas un « non »
  for (const answer of answers) {
    const text = answer.status === 'fulfilled' ? answer.value.trim().toLowerCase() : '';
    if (text === 'yes') yes++;
    else if (text !== 'no') unknown++;
  }

  if (yes >= needed) return 'yes';
  return yes + unknown >= needed ? 'unsure' : 'no';
}
