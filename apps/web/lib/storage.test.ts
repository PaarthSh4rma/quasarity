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
it("migrates v1 discoveries while retaining the full original discovery record", () => {
  const old = {
    ...freshPlayer(),
    schemaVersion: 1,
    discoveries: {
      "rocky-worlds:0": {
        questionId: "rocky-worlds",
        at: 10,
        missionId: "original",
      },
    },
  };
  const migrated = parsePlayer(old);
  expect(migrated.schemaVersion).toBe(2);
  expect(migrated.discoveries["planet:earth"].originalEntityId).toBe(
    "rocky-worlds:0",
  );
  expect(migrated.discoveries["planet:earth"].contentVersion).toBe("content-1");
  expect(migrated.legacyDiscoveryRecords).toEqual(old.discoveries);
  expect(parsePlayer(migrated)).toEqual(migrated);
});
it("keeps exposure history ordered and bounded without blocking replay", () => {
  let m = transition(createMission("recent", 0, true), {
    type: "start",
    at: 1,
  });
  m = transition(m, { type: "pass", at: 2, token: roundToken(m) });
  const player = {
    ...freshPlayer(),
    exposed: [m.questionIds[0], ...m.questionIds.slice(1)],
  };
  const saved = recordMission(player, m);
  expect(saved.exposed.at(-1)).toBe(m.questionIds[0]);
  expect(new Set(saved.exposed).size).toBe(saved.exposed.length);
});
