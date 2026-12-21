import { describe, expect, it } from "vitest";
import { answerFromDocs } from "./answer-from-docs";
import { buildIndex, similarity, type Passage } from "./vector-index";

// A toy embedding: one dimension per theme. A real model learns hundreds of them.
const THEMES = [/peinture|déchets dangereux/i, /samedi|horaires/i, /salaire|prime/i];
const embed = async (text: string) => THEMES.map((theme) => (theme.test(text) ? 1 : 0.01));

const PASSAGES: Passage[] = [
  { title: "Horaires", text: "Ouvert le samedi matin.", audience: "public" },
  { title: "Déchèterie, page 14", text: "Déchets dangereux : sur rendez-vous.", audience: "public" },
  { title: "Note interne", text: "Prime des agents : 200 €.", audience: "staff" },
];

function fakeModel(answer: string) {
  const prompts: string[] = [];
  const ask = async (prompt: string) => {
    prompts.push(prompt);
    return answer;
  };
  return { ask, prompts };
}

describe("searching by meaning", () => {
  it("compares directions, not lengths", () => {
    expect(similarity([1, 2], [10, 20])).toBeCloseTo(1);
    expect(similarity([1, 0], [0, 1])).toBe(0);
  });

  it("finds a passage that shares no word with the question", async () => {
    const index = await buildIndex(PASSAGES, embed);
    const [first] = await index.search("Où jeter un pot de peinture ?", ["public"], 1);
    expect(first?.passage.title).toBe("Déchèterie, page 14");
  });

  it("never returns what the person may not read", async () => {
    const index = await buildIndex(PASSAGES, embed);
    const forPublic = await index.search("Quelle prime ?", ["public"], 10);
    expect(forPublic.map((f) => f.passage.title)).not.toContain("Note interne");
    const forStaff = await index.search("Quelle prime ?", ["public", "staff"], 1);
    expect(forStaff[0]?.passage.title).toBe("Note interne");
  });
});

describe("answering from the documents", () => {
  const QUESTION = "Où jeter un pot de peinture ?";

  it("gives the model the right passage, and returns the source it cites", async () => {
    const { ask, prompts } = fakeModel("Sur rendez-vous [1].");
    const answer = await answerFromDocs(QUESTION, ["public"], await buildIndex(PASSAGES, embed), ask);
    expect(answer.sources.map((s) => s.title)).toEqual(["Déchèterie, page 14"]);
    expect(prompts[0]).toContain("sur rendez-vous");
    expect(prompts[0]).not.toContain("samedi matin");
  });

  it("does not call the model when nothing is close enough", async () => {
    const { ask, prompts } = fakeModel("Paris [1].");
    const answer = await answerFromDocs("Quelle prime ?", ["public"], await buildIndex(PASSAGES, embed), ask);
    expect(answer.sources).toEqual([]);
    expect(prompts).toEqual([]);
  });

  it.each(["Oui, dans la plupart des déchèteries.", "Oui [7].", "Oui [0]."])(
    "does not show an answer without a real source: %s",
    async (text) => {
      const { ask } = fakeModel(text);
      const answer = await answerFromDocs(QUESTION, ["public"], await buildIndex(PASSAGES, embed), ask);
      expect(answer.text).not.toBe(text);
      expect(answer.sources).toEqual([]);
    },
  );
});
