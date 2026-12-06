import { it, expect } from "vitest";
import { careerTotals } from "@outlier/career-engine";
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
  expect(migrated.schemaVersion).toBe(3);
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

it("moves older flights into the lifetime rollup and retains one first-light patch", () => {
  const flights = Array.from({ length: 52 }, (_, i) =>
    completeFlight("log-" + i, i * 100),
  );
  const player = flights.reduce(recordMission, freshPlayer());
  expect(player.history).toHaveLength(50);
  expect(player.career.archive.flights).toBe(2);
  expect(Object.keys(player.career.archivedMissions)).toHaveLength(2);
  expect(player.career.patches["first-light"]?.missionId).toBe("log-0");
  expect(careerTotals(player.career, player.history).flights).toBe(52);
  expect(
    careerTotals(recordMission(player, flights[0]).career, player.history)
      .flights,
  ).toBe(52);
  expect(parsePlayer(player)).toEqual(player);
});

it("migrates schema 2 flight evidence, keeps motion and scores, and starts sound muted", () => {
  const flight = completeFlight("existing", 100);
  const legacy = {
    ...freshPlayer(),
    schemaVersion: 2,
    revision: 8,
    settings: { untimed: true, reducedMotion: true },
    mission: flight,
    history: [flight],
  };
  const player = parsePlayer(legacy);
  expect(player.settings).toEqual({
    untimed: true,
    reducedMotion: true,
    sound: false,
  });
  expect(player.revision).toBe(8);
  expect(player.mission).toEqual(flight);
  expect(player.selectedShip).toBe("pathfinder");
  expect(player.career.patches["first-light"]?.missionId).toBe("existing");
  expect(() => parsePlayer({ ...player, selectedShip: "singularity" })).toThrow(
    "locked",
  );
});

function completeFlight(seed: string, started: number) {
  let flight = transition(createMission(seed, started), {
    type: "start",
    at: started,
  });
  for (let i = 0; i < 7; i++) {
    flight = transition(flight, {
      type: "pass",
      at: started + i * 2 + 1,
      token: roundToken(flight),
    });
    flight = transition(flight, { type: "next", at: started + i * 2 + 2 });
  }
  return flight;
}
