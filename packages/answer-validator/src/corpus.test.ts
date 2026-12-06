import { it, expect } from "vitest";
import {
  QUESTIONS,
  knownEntityIds,
  questionById,
} from "@outlier/question-engine";
import { validateAnswer } from "./index";
import cases from "../../../tests/validator-corpus.json";
for (const row of cases)
  it(`adversarial corpus: ${row.case}: ${row.input}`, () => {
    const q = row.questionId
      ? questionById(row.questionId)
      : QUESTIONS.find(
          (q) =>
            q.templateId === row.template &&
            JSON.stringify(q.parameters) === JSON.stringify(row.params),
        );
    expect(q).toBeDefined();
    const verdict = validateAnswer(row.input, q!, { knownEntityIds });
    expect(verdict.verdict).toBe(row.verdict);
    if (row.entityId) expect(verdict.entityId).toBe(row.entityId);
  });
it("does not reinterpret a known invalid identity as an approved typo", () => {
  const q = questionById("rocky-worlds");
  const context = {
    knownEntityIds: (name: string) =>
      name === "mercurry" ? new Set(["unrelated:Mercurry"]) : undefined,
  };
  expect(validateAnswer("Mercurry", q, context).scoreEligible).toBe(false);
});
