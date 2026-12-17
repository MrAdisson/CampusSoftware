// Généré depuis la fiche system/resilience/circuit-breaker (bloc « circuit-breaker.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export class CircuitOpenError extends Error {
  constructor() {
    super("circuit ouvert : appel non tenté");
  }
}

type State = "closed" | "open" | "half-open";

export class CircuitBreaker {
  private state: State = "closed";
  private failures = 0;
  private openedAt = 0;

  constructor(
    private readonly failureThreshold: number,
    private readonly resetTimeoutMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  get currentState(): State {
    return this.state;
  }

  async call<T>(action: () => Promise<T>): Promise<T> {
    if (this.state === "open") {
      if (this.now() - this.openedAt < this.resetTimeoutMs) throw new CircuitOpenError();
      this.state = "half-open"; // le délai est passé : un appel d'essai
    }
    try {
      const result = await action();
      this.state = "closed";
      this.failures = 0;
      return result;
    } catch (error) {
      this.failures++;
      if (this.state === "half-open" || this.failures >= this.failureThreshold) {
        this.state = "open";
        this.openedAt = this.now();
      }
      throw error;
    }
  }
}
