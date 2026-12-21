// Généré depuis la fiche ai/quality/evals (bloc « run-evals.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Case = { id: string; input: string; expected: string };
export type Result = { id: string; passed: number; trials: number };

export async function runEvals(
  cases: Case[],
  app: (input: string) => Promise<string>,
  grade: (output: string, testCase: Case) => boolean | Promise<boolean>,
  trials = 3, // le modèle varie : un seul essai peut réussir par chance
): Promise<Result[]> {
  const runCase = async (testCase: Case): Promise<Result> => {
    const attempts = Array.from({ length: trials }, async () =>
      grade(await app(testCase.input), testCase),
    );
    const passed = (await Promise.all(attempts)).filter(Boolean).length;
    return { id: testCase.id, passed, trials };
  };
  return Promise.all(cases.map(runCase));
}

/** Le score cache les échanges : 3 cas réparés, 3 cas cassés, et il n'a pas bougé. */
export function compare(before: Result[], after: Result[]) {
  const rate = (r: Result) => r.passed / r.trials;
  const score = (all: Result[]) => all.reduce((sum, r) => sum + rate(r), 0) / all.length;
  const previous = new Map(before.map((r) => [r.id, rate(r)]));

  return {
    before: score(before),
    after: score(after),
    regressed: after.filter((r) => rate(r) < (previous.get(r.id) ?? 0)).map((r) => r.id),
  };
}
