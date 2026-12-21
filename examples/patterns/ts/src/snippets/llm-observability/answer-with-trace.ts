// Généré depuis la fiche ai/architecture/llm-observability (bloc « answer-with-trace.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { traceStep, type Tracer } from "./trace-step";

export type Reply = {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  stopReason: string;
};

const PROMPT = { name: "rental-assistant", version: "14" };

export async function answerWithTrace(
  question: string,
  tracer: Tracer,
  search: (question: string) => Promise<{ id: string; text: string }[]>,
  ask: (question: string, passages: string[]) => Promise<Reply>,
): Promise<{ text: string; traceId: string }> {
  const passages = await traceStep(tracer, "search", () => search(question), (found) => ({
    "app.passages": found.map((p) => p.id), // les identifiants, pas les textes
  }));

  const reply = await traceStep(
    tracer,
    "chat",
    () => ask(question, passages.map((p) => p.text)),
    (r) => ({
      "gen_ai.prompt.name": PROMPT.name,
      "gen_ai.prompt.version": PROMPT.version,
      "gen_ai.response.model": r.model,
      "gen_ai.usage.input_tokens": r.inputTokens,
      "gen_ai.usage.output_tokens": r.outputTokens,
      "gen_ai.response.finish_reasons": [r.stopReason],
    }),
  );
  return { text: reply.text, traceId: tracer.traceId }; // pour le bouton « signaler »
}
