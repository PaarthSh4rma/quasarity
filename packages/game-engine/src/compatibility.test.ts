import { it, expect } from "vitest";
import {
  createMission,
  transition,
  parseMission,
  roundToken,
  totalScore,
  missionMaxScore,
  type Mission,
} from "./index";
import {
  LEGACY_QUESTIONS,
  IGNITION_QUESTIONS,
  IGNITION_BUNDLE,
  SUPERNOVA_BUNDLE,
  SUPERNOVA_QUESTIONS,
  QUESTIONS,
  questionById,
} from "@outlier/question-engine";
function legacyMission(): Mission {
  return {
    ...createMission("legacy", 0, true),
    contentVersion: "content-1",
    questionIds: LEGACY_QUESTIONS.slice(0, 7).map((q) => q.id),
    contentChecksum: undefined,
    compositionVersion: undefined,
    rulesetVersion: undefined,
    selectionRelaxations: undefined,
  };
}
it("resumes content-1 under original question identities, validator and scoring", () => {
  let m = transition(legacyMission(), { type: "start", at: 1 });
  m = transition(m, {
    type: "submit",
    at: 2,
    token: roundToken(m),
    answer: "Mercurry",
  });
  expect(m.results[0].entityId).toBe("rocky-worlds:3");
  expect(parseMission(m)).toEqual(m);
});
it("historical seven-round maximum remains exactly 700", () => {
  let m = transition(legacyMission(), { type: "start", at: 1 });
  for (let i = 0; i < 7; i++) {
    m = transition(m, {
      type: "submit",
      at: 2,
      token: roundToken(m),
      answer: questionById(m.questionIds[i], "content-1").answers.at(-1)!.name,
    });
    m = transition(m, { type: "next", at: 3 });
  }
  expect(m.phase).toBe("complete");
  expect(totalScore(m)).toBe(700);
  expect(parseMission(m)).toEqual(m);
});
it("rejects changed or missing content fingerprints and unknown rules", () => {
  const m = createMission("pin", 0);
  for (const change of [
    { contentChecksum: "f".repeat(64) },
    { contentChecksum: undefined },
    { rulesetVersion: "future" },
    { contentVersion: "content-999" },
  ])
    expect(() => parseMission({ ...m, ...change })).toThrow();
});
it("ambiguity retries do not extend a deadline and an expired retry scores zero", () => {
  const africa = QUESTIONS.find(
    (q) => q.templateId === "geo.region" && q.parameters?.region === "Africa",
  )!;
  let m = createMission("ambiguous-clock", 0);
  m = {
    ...m,
    questionIds: [
      africa.id,
      ...m.questionIds.filter((id) => id !== africa.id),
    ].slice(0, 7),
  };
  m = transition(m, { type: "start", at: 100 });
  const same = transition(m, {
    type: "submit",
    at: 500,
    token: roundToken(m),
    answer: "Congo",
  });
  expect(same).toBe(m);
  expect(same.deadline).toBe(25100);
  const expired = transition(same, {
    type: "submit",
    at: 25100,
    token: roundToken(same),
    answer: "Congo-Kinshasa",
  });
  expect(expired.results[0].verdict).toBe("timeout");
  expect(totalScore(expired)).toBe(0);
  const resolved = transition(m, {
    type: "submit",
    at: 1000,
    token: roundToken(m),
    answer: "Congo-Kinshasa",
  });
  expect(resolved.results[0].verdict).toBe("valid");
  expect(resolved.results[0].entityId).toBe("country:COD");
});

it("restores an IGNITION save using its original checksum, answer and rank", () => {
  const ids = IGNITION_QUESTIONS.filter((q) => q.id !== "rocky-worlds")
    .slice(0, 6)
    .map((q) => q.id);
  let original: Mission = {
    ...createMission("ignition-save", 0),
    contentVersion: "content-2",
    compositionVersion: "composition-2",
    rulesetVersion: "knowledge-2",
    contentChecksum: IGNITION_BUNDLE.checksum,
    questionIds: ["rocky-worlds", ...ids],
  };
  original = transition(original, { type: "start", at: 10 });
  expect(parseMission(original).deadline).toBe(25010);
  original = transition(original, {
    type: "submit",
    at: 500,
    token: roundToken(original),
    answer: "Mercurry",
  });
  expect(parseMission(original).results[0].score).toBe(100);
  expect(questionById("rocky-worlds").rarity?.eligible).toBe(false);
  expect(() =>
    parseMission({ ...original, contentChecksum: "0".repeat(64) }),
  ).toThrow("checksum");
});

it("preserves a content-3 Observatory score for a question promoted in content-4", () => {
  const q = questionById("geo.region:2d7368ecee78736d", "content-3");
  expect(q.rarity?.eligible).toBe(false);
  expect(questionById(q.id, "content-4").rarity?.eligible).toBe(true);
  const other = SUPERNOVA_QUESTIONS.filter(
    (item) => item.id !== q.id && !item.rarity?.eligible,
  ).slice(0, 6);
  let mission: Mission = {
    ...createMission("archived-observatory", 0, true),
    contentChecksum: SUPERNOVA_BUNDLE.checksum,
    contentVersion: "content-3",
    rulesetVersion: SUPERNOVA_BUNDLE.rulesetVersion,
    compositionVersion: SUPERNOVA_BUNDLE.compositionVersion,
    questionIds: [q.id, ...other.map((item) => item.id)],
  };
  mission = transition(mission, { type: "start", at: 0 });
  mission = transition(mission, {
    type: "submit",
    at: 1,
    answer: "Tuvalu",
    token: roundToken(mission),
  });
  expect(totalScore(mission)).toBe(60);
  expect(parseMission(mission)).toEqual(mission);
  expect(missionMaxScore(mission)).toBe(420);
  expect(() =>
    parseMission({ ...mission, contentChecksum: "0".repeat(64) }),
  ).toThrow("checksum");
});
