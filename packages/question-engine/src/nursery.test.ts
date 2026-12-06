import { expect, it } from "vitest";
import { validateAnswer } from "@outlier/answer-validator";
import { rarityScore } from "@outlier/scoring-engine";
import {
  answerContext,
  answerOverlap,
  BUNDLE,
  FLAGSHIP_QUESTIONS,
  OBSERVATORY_QUESTIONS,
  SUPERNOVA_BUNDLE,
  composeNursery,
  questionById,
} from "./index";

it("meets each minimum content target without ranking Observatory questions", () => {
  const counts = new Map<string, number>();
  expect(FLAGSHIP_QUESTIONS.length).toBeGreaterThanOrEqual(250);
  for (const prompt of FLAGSHIP_QUESTIONS) {
    counts.set(prompt.category, (counts.get(prompt.category) ?? 0) + 1);
    const scores = prompt.answers.map((answer) =>
      rarityScore(answer, prompt.answers),
    );
    expect(Math.min(...scores)).toBe(20);
    expect(Math.max(...scores)).toBe(100);
    expect(new Set(scores).size).toBeGreaterThanOrEqual(3);
    for (const answer of prompt.answers) {
      const input = validateAnswer(
        answer.name,
        prompt,
        answerContext("content-4"),
      );
      expect(input.entityId, prompt.id + " / " + answer.name).toBe(answer.id);
    }
  }
  expect(counts.size).toBeGreaterThanOrEqual(8);
  expect(
    [...counts.values()].filter((count) => count >= 20).length,
  ).toBeGreaterThanOrEqual(6);
  expect(
    Math.max(...counts.values()) / FLAGSHIP_QUESTIONS.length,
  ).toBeLessThanOrEqual(0.25);
  expect(
    OBSERVATORY_QUESTIONS.every((q) =>
      q.answers.every((a) => a.prominence === null),
    ),
  ).toBe(true);
  expect(BUNDLE.manifest.originalChecksum).toBe(SUPERNOVA_BUNDLE.checksum);
});

it("sustains full flagship eligibility, category variety and 28-round recency", () => {
  const seen: string[] = [];
  for (let i = 0; i < 40; i++) {
    const flight = composeNursery(`nursery-test:${i}`, seen, "explore");
    expect(flight.relaxations).toEqual([]);
    const questions = flight.questionIds.map((id) => questionById(id));
    expect(
      questions.every(
        (q) => q.rarity?.eligible && !seen.slice(-28).includes(q.id),
      ),
    ).toBe(true);
    expect(
      new Set(questions.map((q) => q.category)).size,
    ).toBeGreaterThanOrEqual(5);
    questions.forEach((q, j) => {
      for (const earlier of questions.slice(0, j))
        expect(answerOverlap(q, earlier)).toBeLessThanOrEqual(0.45);
    });
    seen.push(...flight.questionIds);
  }
});
