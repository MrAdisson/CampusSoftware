import { describe, expect, it } from "vitest";
import { answerWithTrace, type Reply } from "./answer-with-trace";
import { traceStep, type Span, type Tracer } from "./trace-step";

function memoryTracer() {
  const spans: Span[] = [];
  let clock = 0;
  const tracer: Tracer = { traceId: "t-1", send: (span) => spans.push(span), now: () => (clock += 100) };
  return { spans, tracer };
}

const REPLY: Reply = {
  text: "Oui, la piscine est chauffée.",
  model: "model-b",
  inputTokens: 1840,
  outputTokens: 60,
  stopReason: "stop",
};
const search = async () => [{ id: "house-21", text: "Piscine chauffée. Code portail 4471." }];

describe("answerWithTrace", () => {
  it("records what is needed to understand a wrong answer", async () => {
    const { spans, tracer } = memoryTracer();
    const answer = await answerWithTrace("La piscine ?", tracer, search, async () => REPLY);

    expect(answer).toEqual({ text: REPLY.text, traceId: "t-1" });
    expect(spans.map((s) => [s.traceId, s.name, s.durationMs])).toEqual([
      ["t-1", "search", 100],
      ["t-1", "chat", 100],
    ]);
    expect(spans[0]!.attributes).toEqual({ "app.passages": ["house-21"] });
    expect(spans[1]!.attributes).toMatchObject({
      "gen_ai.prompt.version": "14",
      "gen_ai.response.model": "model-b",
      "gen_ai.usage.input_tokens": 1840,
      "gen_ai.response.finish_reasons": ["stop"],
    });
  });

  it("keeps the texts out of the trace", async () => {
    const { spans, tracer } = memoryTracer();
    await answerWithTrace("Je suis Léa Martin", tracer, search, async () => REPLY);
    const sent = JSON.stringify(spans);
    for (const text of ["Léa Martin", "4471", REPLY.text]) expect(sent).not.toContain(text);
  });

  it("gives the passages found to the model", async () => {
    let received: string[] = [];
    await answerWithTrace("La piscine ?", memoryTracer().tracer, search, async (_question, passages) => {
      received = passages;
      return REPLY;
    });
    expect(received).toEqual(["Piscine chauffée. Code portail 4471."]);
  });
});

describe("traceStep", () => {
  it("records a failed step, then lets the error through", async () => {
    const { spans, tracer } = memoryTracer();
    const fail = async () => {
      throw new RangeError("secret detail");
    };
    await expect(traceStep(tracer, "chat", fail, () => ({}))).rejects.toThrow(RangeError);
    expect(spans).toEqual([{ traceId: "t-1", name: "chat", durationMs: 100, attributes: {}, error: "RangeError" }]);
  });

  it("still returns the result when the trace cannot be sent or described", async () => {
    const down: Tracer = {
      traceId: "t-1",
      now: () => 0,
      send: () => {
        throw new Error("collector down");
      },
    };
    expect(await traceStep(down, "chat", async () => 42, () => ({}))).toBe(42);

    const { spans, tracer } = memoryTracer();
    const badDescription = () => {
      throw new Error("bug");
    };
    expect(await traceStep(tracer, "chat", async () => 42, badDescription)).toBe(42);
    expect(spans).toEqual([]);
  });
});
