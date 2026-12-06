import { it, expect } from "vitest";
import { QUESTIONS, randomFromSeed } from "@outlier/question-engine";
import { rarityScore, hasRarityEstimate } from "./index";
it("holds monotonicity, bounds, ties and deterministic fallback over generated arbitrary prior sets", () => {
  const rng = randomFromSeed("scoring-invariants-2"),
    base = QUESTIONS[0].answers[0];
  for (let run = 0; run < 500; run++) {
    const answers = Array.from(
      { length: 3 + Math.floor(rng() * 70) },
      (_, i) => ({
        ...base,
        id: String(i),
        prominence: rng() < 0.25 ? null : 1 + Math.floor(rng() * 8),
      }),
    );
    for (const a of answers) {
      const score = rarityScore(a, answers);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
      expect(rarityScore({ ...a, name: "alias" }, answers)).toBe(score);
      if (a.prominence === null) {
        expect(score).toBe(60);
        expect(hasRarityEstimate(a, answers)).toBe(false);
      }
    }
    const ranked = answers
      .filter((a) => a.prominence !== null)
      .sort((a, b) => a.prominence! - b.prominence!);
    for (let i = 1; i < ranked.length; i++)
      expect(rarityScore(ranked[i], answers)).toBeGreaterThanOrEqual(
        rarityScore(ranked[i - 1], answers),
      );
  }
});
