// Généré depuis la fiche ai/architecture/llm-observability (bloc « trace-step.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Attributes = Record<string, string | number | string[]>;
export type Span = {
  traceId: string;
  name: string;
  durationMs: number;
  attributes: Attributes;
  error?: string;
};
export type Tracer = { traceId: string; send: (span: Span) => void; now: () => number };

/** Exécute une étape et la note, qu'elle réussisse ou non. */
export async function traceStep<T>(
  { traceId, send, now }: Tracer,
  name: string,
  run: () => Promise<T>,
  describe: (result: T) => Attributes,
): Promise<T> {
  const start = now();
  const record = (details: () => Pick<Span, "attributes" | "error">) => {
    try {
      send({ traceId, name, durationMs: now() - start, ...details() });
    } catch {
      // Une panne de l'observabilité ne doit jamais priver quelqu'un de sa réponse
    }
  };

  let result: T;
  try {
    result = await run();
  } catch (error) {
    record(() => ({ attributes: {}, error: error instanceof Error ? error.name : "unknown" }));
    throw error;
  }
  record(() => ({ attributes: describe(result) }));
  return result;
}
