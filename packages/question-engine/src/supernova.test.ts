import { expect, it } from "vitest";
import { validateAnswer } from "@outlier/answer-validator";
import { rarityScore } from "@outlier/scoring-engine";
import {
  SUPERNOVA_QUESTIONS as QUESTIONS,
  answerContext,
  composeSupernova,
  questionById,
} from "./index";

const FLAGSHIP_QUESTIONS = QUESTIONS.filter((q) => q.rarity?.eligible);
const OBSERVATORY_QUESTIONS = QUESTIONS.filter((q) => !q.rarity?.eligible);

it("keeps the flagship diverse and fully ranked and the Observatory neutral", () => {
  const categories = new Map<string, number>();
  expect(new Set(QUESTIONS.map((q) => q.category)).size).toBe(12);
  expect(FLAGSHIP_QUESTIONS.length).toBeGreaterThanOrEqual(7);
  for (const q of FLAGSHIP_QUESTIONS) {
    categories.set(q.category, (categories.get(q.category) ?? 0) + 1);
    expect(q.rarity?.signal).toBe("question-editorial-v1");
    expect(q.source.url).toMatch(/^https:\/\//);
    expect(q.answers.every((a) => a.prominence !== null)).toBe(true);
    expect(
      new Set(q.answers.map((a) => rarityScore(a, q.answers))).size,
    ).toBeGreaterThanOrEqual(3);
  }
  expect(
    Math.max(...categories.values()) / FLAGSHIP_QUESTIONS.length,
  ).toBeLessThanOrEqual(0.25);
  expect(
    OBSERVATORY_QUESTIONS.every((q) =>
      q.answers.every((a) => rarityScore(a, q.answers) === 60),
    ),
  ).toBe(true);
});

it("keeps mode eligibility through deterministic exhaustion", () => {
  const history = QUESTIONS.map((q) => q.id);
  for (const mode of ["explore", "practice"] as const) {
    const flight = composeSupernova("all-seen", history, mode);
    expect(flight).toEqual(composeSupernova("all-seen", history, mode));
    expect(new Set(flight.questionIds).size).toBe(7);
    expect(
      flight.questionIds.every(
        (id) =>
          questionById(id, "content-3").rarity?.eligible ===
          (mode === "explore"),
      ),
    ).toBe(true);
  }
});

it("accepts every question-specific alias and scores it as its canonical entity", () => {
  for (const q of FLAGSHIP_QUESTIONS)
    for (const answer of q.answers)
      for (const text of [answer.name, ...answer.aliases]) {
        const result = validateAnswer(text, q, answerContext("content-3"));
        expect(result.entityId, q.id + " / " + text).toBe(answer.id);
        expect(
          rarityScore(
            q.answers.find((a) => a.id === result.entityId)!,
            q.answers,
          ),
        ).toBe(rarityScore(answer, q.answers));
      }
});

it("keeps familiarity contextual when one canonical title appears in multiple sets", () => {
  const first = questionById(
    "literature.first-folio-genre:comedy",
    "content-3",
  );
  const second = questionById(
    "literature.first-folio-debut:previously-unpublished",
  );
  const comedy = first.answers.find((a) => a.name === "The Comedy of Errors")!;
  const debut = second.answers.find((a) => a.name === "The Comedy of Errors")!;
  expect(comedy.id).toBe(debut.id);
  expect(rarityScore(comedy, first.answers)).not.toBe(
    rarityScore(debut, second.answers),
  );
});
