// Généré depuis la fiche system/data/saga (bloc « saga.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Step = {
  name: string;
  run: () => Promise<void>;
  compensate: () => Promise<void>;
};

export class SagaFailed extends Error {
  constructor(
    readonly failedStep: string,
    readonly cause: unknown,
  ) {
    super(`étape « ${failedStep} » en échec`);
  }
}

export async function runSaga(steps: Step[]): Promise<void> {
  const done: Step[] = [];
  for (const step of steps) {
    try {
      await step.run();
      done.push(step);
    } catch (cause) {
      for (const previous of done.reverse()) await previous.compensate();
      throw new SagaFailed(step.name, cause);
    }
  }
}
