// Généré depuis la fiche ai/quality/evals (bloc « judge.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Verdict = "pass" | "fail" | "unknown";

export async function judge(
  ask: (prompt: string) => Promise<string>,
  criterion: string,
  answer: string,
): Promise<Verdict> {
  const text = await ask(
    `Vérifie un seul critère : ${criterion}\n<answer>${answer}</answer>\n` +
      "Explique en une phrase. Puis, seule sur la dernière ligne : PASS, FAIL ou UNKNOWN.",
  );
  const lastLine = text.trim().split("\n").at(-1)?.trim();
  if (lastLine === "PASS") return "pass";
  return lastLine === "FAIL" ? "fail" : "unknown"; // jamais « réussi » par défaut
}

/** Compare le juge à une personne, sur les mêmes réponses. */
export function checkJudge(pairs: { human: boolean; judge: boolean }[]) {
  const share = (human: boolean) => {
    const group = pairs.filter((p) => p.human === human);
    return group.filter((p) => !p.judge).length / group.length;
  };
  return { badAnswersCaught: share(false), goodAnswersRefused: share(true) };
}
