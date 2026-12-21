import { describe, expect, it } from "vitest";
import { checkJudge, judge } from "./judge";
import { compare, runEvals, type Case } from "./run-evals";

const CASES: Case[] = [
  { id: "chocolate", input: "Mon chien a mangé du chocolat", expected: "urgent" },
  { id: "kibble", input: "Mon chat boude ses croquettes", expected: "question" },
];
const exact = (output: string, c: Case) => output === c.expected;

describe("running evals", () => {
  it("tries every case several times and counts the successes", async () => {
    let calls = 0;
    const flaky = async (input: string) =>
      input.includes("chocolat") && ++calls % 3 === 0 ? "question" : input.includes("chocolat") ? "urgent" : "question";
    expect(await runEvals(CASES, flaky, exact)).toEqual([
      { id: "chocolate", passed: 2, trials: 3 },
      { id: "kibble", passed: 3, trials: 3 },
    ]);
  });

  it("shows the case that broke even when the score has not moved", async () => {
    const before = await runEvals(CASES, async () => "question", exact);
    const after = await runEvals(CASES, async () => "urgent", exact);
    expect(compare(before, after)).toEqual({ before: 0.5, after: 0.5, regressed: ["kibble"] });
  });

  it("does not call a new case a regression", () => {
    const report = compare([], [{ id: "new", passed: 0, trials: 3 }]);
    expect(report.regressed).toEqual([]);
  });
});

describe("a judge", () => {
  const says = (text: string) => async () => text;

  it("reads the verdict on the last line only", async () => {
    expect(await judge(says("On pourrait dire FAIL.\nPASS\n"), "poli", "Bonjour")).toBe("pass");
    expect(await judge(says("Trop sec.\nFAIL"), "poli", "Non.")).toBe("fail");
  });

  it("never counts an unclear verdict as a success", async () => {
    for (const text of ["", "Très bien !", "UNKNOWN", "PASS, je crois"]) {
      expect(await judge(says(text), "poli", "Bonjour")).toBe("unknown");
    }
  });

  it("that always says yes catches nothing, despite 95% agreement", () => {
    const pairs = Array.from({ length: 100 }, (_, i) => ({ human: i >= 5, judge: true }));
    expect(checkJudge(pairs)).toEqual({ badAnswersCaught: 0, goodAnswersRefused: 0 });
  });

  it("is measured on both kinds of mistake", () => {
    const pairs = [
      { human: false, judge: false },
      { human: false, judge: true },
      { human: true, judge: true },
      { human: true, judge: false },
      { human: true, judge: true },
      { human: true, judge: true },
    ];
    expect(checkJudge(pairs)).toEqual({ badAnswersCaught: 0.5, goodAnswersRefused: 0.25 });
  });
});
