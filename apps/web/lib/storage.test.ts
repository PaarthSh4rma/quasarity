import { it, expect } from "vitest";
import { createMission, transition, roundToken } from "@outlier/game-engine";
import { questionById } from "@outlier/question-engine";
import { freshPlayer, parsePlayer, recordMission } from "./storage";
it("migrates v0 settings and rejects unknown/corrupt snapshots", () => {
  expect(
    parsePlayer({ schemaVersion: 0, untimed: true }).settings.untimed,
  ).toBe(true);
  expect(() => parsePlayer({ schemaVersion: 99 })).toThrow();
  expect(() => parsePlayer({ ...freshPlayer(), bestScore: 701 })).toThrow();
});
it("records discoveries exactly once across repeated saves", () => {
  let m = transition(createMission("persist", 0, true), {
    type: "start",
    at: 1,
  });
  m = transition(m, {
    type: "submit",
    at: 2,
    token: roundToken(m),
    answer: questionById(m.questionIds[0]).answers[0].name,
  });
  const p = recordMission(freshPlayer(), m);
  expect(Object.keys(recordMission(p, m).discoveries)).toHaveLength(1);
  expect(parsePlayer(p)).toEqual(p);
});
