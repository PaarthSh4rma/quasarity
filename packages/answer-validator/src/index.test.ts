import { describe, it, expect } from "vitest";
import { normalize, validateAnswer } from "./index";
import { QUESTIONS, questionById } from "@outlier/question-engine";
describe("deterministic validation", () => {
  it("normalizes Unicode, diacritics, spaces and punctuation", () =>
    expect(normalize("  CHARLOTTE Bröntë!  ")).toBe("charlotte bronte"));
  it("accepts every canonical and explicit alias", () => {
    for (const q of QUESTIONS)
      for (const a of q.answers)
        for (const input of [a.name, ...a.aliases])
          if (q.ambiguities?.some((c) => c.alias === normalize(input))) {
            expect(validateAnswer(input, q).verdict).toBe("ambiguous");
          } else expect(validateAnswer(input, q).entityId).toBe(a.id);
  });
  it("does not accept substrings or near-country names", () => {
    const q = questionById("eec-founders");
    for (const answer of [
      "land",
      "Lux",
      "Australia",
      "Austria",
      "Guinea",
      "Congo",
      "Nether",
      "Belgiums",
    ])
      expect(validateAnswer(answer, q).scoreEligible).toBe(false);
  });
  it("accepts a conservative long-name typo", () =>
    expect(
      validateAnswer("Mercurry", questionById("rocky-worlds")).method,
    ).toBe("fuzzy"));
  it("rejects short fuzzy answers and empty/oversized text", () => {
    for (const answer of ["GAT", "", "x".repeat(121)])
      expect(
        validateAnswer(answer, questionById("safe-http")).scoreEligible,
      ).toBe(false);
  });
  it("does not accept a wrong contextual entity", () =>
    expect(validateAnswer("Pluto", questionById("rocky-worlds")).verdict).toBe(
      "invalid",
    ));
  it("detects exact ambiguity", () => {
    const q = questionById("rocky-worlds");
    const answers = q.answers.map((a) => ({ ...a, aliases: ["world"] }));
    expect(validateAnswer("world", { answers }).verdict).toBe("ambiguous");
  });
  it("rejects other named entities that resemble valid names", () => {
    const q = {
      answers: [
        {
          ...questionById("eec-founders").answers[0],
          name: "Australia",
          aliases: [],
        },
      ],
    };
    expect(validateAnswer("Austria", q).scoreEligible).toBe(false);
  });
});
