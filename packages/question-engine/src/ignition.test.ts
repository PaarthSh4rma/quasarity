import { it, expect } from "vitest";
import {
  IGNITION_BUNDLE,
  QUESTIONS,
  LEGACY_QUESTIONS,
  questionById,
  composeExpedition,
  answerOverlap,
} from "./index";
import { ChallengeDescriptorSchema } from "@outlier/knowledge-schema";
it("retains every original prompt and historical score prior under its original bundle", () => {
  for (const q of LEGACY_QUESTIONS) {
    const latest = questionById(q.id, "content-2");
    expect(latest.prompt).toBe(q.prompt);
    expect(latest.answers.map((a) => a.prominence)).toEqual(
      q.answers.map((a) => a.prominence),
    );
    expect(questionById(q.id, "content-1").validationVersion).toBe(1);
    expect(latest.validationVersion).toBe(2);
  }
  expect(QUESTIONS.length).toBeGreaterThanOrEqual(300);
  expect(new Set(QUESTIONS.map((q) => q.category)).size).toBeGreaterThanOrEqual(
    8,
  );
});
it("honours configurable strict category and template contracts before relaxing", () => {
  const result = composeExpedition("strict", [], {
    minimumCategories: 7,
    maximumPerCategory: 1,
  });
  expect(
    new Set(result.questionIds.map((id) => questionById(id).category)).size,
  ).toBe(7);
  expect(
    new Set(result.questionIds.map((id) => questionById(id).templateId)).size,
  ).toBe(7);
  expect(result.relaxations).toEqual([]);
});
it("reproduces history-aware selection and always continues after exhaustion", () => {
  const exposed = QUESTIONS.map((q) => q.id);
  const a = composeExpedition("exhausted", exposed),
    b = composeExpedition("exhausted", exposed);
  expect(a).toEqual(b);
  expect(new Set(a.questionIds).size).toBe(7);
  const small = QUESTIONS.slice(0, 7);
  const constrained = composeExpedition(
    "small",
    small.map((q) => q.id),
    { minimumCategories: 7 },
    small,
  );
  expect(new Set(constrained.questionIds).size).toBe(7);
  expect(constrained.relaxations.length).toBeGreaterThan(0);
});
it("treats zero as no recency window and rejects invalid constraints", () => {
  expect(
    composeExpedition("zero", [], { recentWindow: 0 }).questionIds,
  ).toHaveLength(7);
  expect(() =>
    composeExpedition("bad", [], { minimumCategories: 8 }),
  ).toThrow();
});
it("avoids prior and within-expedition answer-set overlap before relaxation", () => {
  const first = composeExpedition("flight-a");
  const second = composeExpedition("flight-b", first.questionIds);
  expect(
    second.questionIds.every((id) => !first.questionIds.includes(id)),
  ).toBe(true);
  const qs = second.questionIds.map((id) => questionById(id));
  for (let i = 0; i < qs.length; i++)
    for (let j = 0; j < i; j++)
      expect(answerOverlap(qs[i], qs[j])).toBeLessThanOrEqual(0.55);
});
it("pins future share/day contracts to explicit versions and question identities", () => {
  const selection = composeExpedition("contract");
  const descriptor = ChallengeDescriptorSchema.parse({
    schemaVersion: 1,
    seed: "contract",
    contentVersion: "content-2",
    contentChecksum: IGNITION_BUNDLE.checksum,
    scoringVersion: "editorial-1",
    compositionVersion: "composition-2",
    rulesetVersion: "knowledge-2",
    questionIds: selection.questionIds,
    referenceDay: "2026-12-06",
  });
  expect(
    ChallengeDescriptorSchema.parse(JSON.parse(JSON.stringify(descriptor))),
  ).toEqual(descriptor);
});
