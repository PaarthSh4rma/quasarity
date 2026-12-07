import { expect, it } from "vitest";
import { MAX_IMPORT_BYTES, readImport } from "./import";
import { freshPlayer, recordMission } from "./storage";
import {
  createChallengeMission,
  dailyDefinition,
  dailyPlan,
  roundToken,
  transition,
} from "@outlier/game-engine";

const file = (value: unknown) => new Blob([JSON.stringify(value)]);

it("accepts supported saves and rejects oversized or unsafe documents", async () => {
  expect(await readImport(file(freshPlayer()))).toEqual(freshPlayer());
  expect(
    (await readImport(file({ schemaVersion: 0, untimed: true }))).settings
      .untimed,
  ).toBe(true);
  await expect(
    readImport({
      size: MAX_IMPORT_BYTES + 1,
      text: async () => {
        throw new Error("unexpected read");
      },
    }),
  ).rejects.toThrow(/5 MiB/);
  await expect(
    readImport(
      new Blob(['{"schemaVersion":0,"untimed":false,"__proto__":{}}']),
    ),
  ).rejects.toThrow(/properties/);
  await expect(
    readImport(file({ ...freshPlayer(), selectedShip: "pulsar" })),
  ).rejects.toThrow(/locked/);
});

it("validates daily completions, records a replay once and rejects invented aggregate scores", async () => {
  const day = "2026-12-07";
  const plan = dailyPlan(day);
  let player = freshPlayer();
  for (const replay of [false, true]) {
    let flight = createChallengeMission(
      replay ? "replay" : "first",
      100,
      plan,
      {
        kind: "daily",
        id: dailyDefinition(day).id,
        day,
        replay,
      },
    );
    flight = transition(flight, { type: "start", at: 100 });
    for (let i = 0; i < 7; i++) {
      flight = transition(flight, {
        type: "pass",
        at: 101 + 2 * i,
        token: roundToken(flight),
      });
      flight = transition(flight, { type: "next", at: 102 + 2 * i });
    }
    player = recordMission(player, flight);
    player = recordMission(player, flight);
  }
  expect(player.daily[day]).toMatchObject({
    first: { flightId: "first", score: 0 },
    best: { flightId: "first" },
    completions: 2,
  });
  expect(Object.keys(player.career.patches)).toEqual(["first-light"]);
  expect(await readImport(file(player))).toEqual(player);
  const forged = structuredClone(player);
  forged.career.archive.propulsion = 600;
  await expect(readImport(file(forged))).rejects.toThrow(/aggregate/);
});
