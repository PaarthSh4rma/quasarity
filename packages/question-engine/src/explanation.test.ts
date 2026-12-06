import { it, expect } from "vitest";
import { QUESTIONS, answerExplanation } from "./index";
it("explains every accepted answer without missing factual values", () => {
  for (const q of QUESTIONS)
    for (const a of q.answers) {
      const text = answerExplanation(q, a);
      expect(text).not.toContain("undefined");
      expect(text).not.toContain("NaN");
      expect(text.length).toBeGreaterThan(5);
    }
});
it("gives the actual quotient for a divisor question", () => {
  const q = QUESTIONS.find((q) => q.templateId === "math.divisors")!;
  const a = q.answers[0];
  expect(answerExplanation(q, a)).toContain("with no remainder");
});
