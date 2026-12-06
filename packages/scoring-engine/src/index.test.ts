import { it, expect } from "vitest";
import { QUESTIONS } from "@outlier/question-engine";
import { rarityScore, progress, destination } from "./index";
it("keeps bounded, monotone scores for every authored set", () => {
  for (const q of QUESTIONS) {
    let last = -1;
    for (const a of [...q.answers]
      .filter((a) => a.prominence !== null)
      .sort((a, b) => (a.prominence ?? 0) - (b.prominence ?? 0))) {
      const s = rarityScore(a, q.answers);
      expect(s).toBeGreaterThanOrEqual(last);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
      last = s;
    }
  }
});
it("defines equal, missing and sparse priors without extreme bonuses", () => {
  const a = QUESTIONS[0].answers[0];
  expect(rarityScore({ ...a, prominence: null }, [a])).toBe(60);
  expect(rarityScore(a, [a, a])).toBe(60);
});
it("uses stable fictional progression and destination boundaries", () => {
  expect(progress(-1)).toBe(0);
  expect(progress(900)).toBe(1);
  expect(destination(200).name).toBe("Mars");
});
