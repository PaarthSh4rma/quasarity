import { describe, expect, it } from "vitest";
import {
  createMission,
  roundToken,
  transition,
  type Mission,
} from "@outlier/game-engine";
import { questionById } from "@outlier/question-engine";
import { rarityScore } from "@outlier/scoring-engine";
import {
  archiveFlights,
  awardFlight,
  backfillCareer,
  careerTotals,
  freshCareer,
  frontierFor,
  rarityDistribution,
  shipUnlocked,
  SHIPS,
  PATCHES,
} from "./index";

export function fly(
  seed: string,
  response: "max" | "min" | "pass",
  practice = false,
  at = 100,
): Mission {
  let mission = createMission(
    seed,
    at,
    true,
    [],
    practice ? "practice" : "explore",
  );
  mission = transition(mission, { type: "start", at });
  for (let i = 0; i < 7; i++) {
    const question = questionById(
      mission.questionIds[i],
      mission.contentVersion,
    );
    const ordered = [...question.answers].sort(
      (a, b) =>
        rarityScore(a, question.answers) - rarityScore(b, question.answers),
    );
    const timing = { token: roundToken(mission), at: at + i * 4 + 1 };
    mission = transition(
      mission,
      response === "pass"
        ? { type: "pass", ...timing }
        : {
            type: "submit",
            answer: (response === "max" ? ordered.at(-1)! : ordered[0]).name,
            ...timing,
          },
    );
    mission = transition(mission, { type: "next", at: timing.at + 1 });
  }
  return mission;
}

describe("career progression", () => {
  it("keeps perfect correctness, maximum score and cumulative frontier independent", () => {
    const common = fly("common", "min");
    const maximum = fly("maximum", "max", false, 300);
    const first = backfillCareer([common]);
    expect(first.patches["perfect-orbit"]?.missionId).toBe(common.id);
    expect(first.patches["impossible-flight"]).toBeUndefined();
    expect(careerTotals(first, [common]).best).toBe(140);

    const both = awardFlight(first, [maximum, common], maximum);
    const totals = careerTotals(both, [maximum, common]);
    expect(both.patches["impossible-flight"]?.missionId).toBe(maximum.id);
    expect(both.patches["first-light"]).toEqual(first.patches["first-light"]);
    expect(totals.correct).toBe(14);
    expect(totals.propulsion).toBe(840);
    expect(totals.best).toBe(700);
    expect(frontierFor(totals.propulsion).id).toBe("solar-voyager");
    expect(rarityDistribution(maximum)).toEqual({ Quasar: 7 });
  });

  it("backfills in recorded order, deduplicates history, and replays archive folds idempotently", () => {
    const first = fly("earliest", "min", false, 100);
    const later = fly("later", "max", false, 200);
    const backfilled = backfillCareer([later, first, later]);
    expect(backfilled.patches["first-light"]?.missionId).toBe("earliest");
    expect(backfilled.patches["cosmic-anomaly"]?.earnedAt).toBe(
      later.results[6].at,
    );
    const archive = archiveFlights(backfilled, [first, first]);
    expect(archive.archive.flights).toBe(1);
    expect(archiveFlights(archive, [first])).toEqual(archive);
    expect(careerTotals(archive, [later, first])).toEqual(
      careerTotals(backfilled, [first, later]),
    );
  });

  it("excludes Observatory and interrupted missions from flagship career metrics and rewards", () => {
    const practice = fly("practice", "max", true);
    const active = transition(createMission("ongoing", 1), {
      type: "start",
      at: 2,
    });
    const stats = careerTotals(freshCareer(), [practice, active]);
    expect(stats.observatory).toEqual({ flights: 1, correct: 7 });
    expect(stats.flights).toBe(0);
    expect(stats.propulsion).toBe(0);
    expect(stats.categories).toEqual({});
    expect(backfillCareer([practice, active]).patches).toEqual({});
  });

  it("uses named category denominators, includes skips, and ranks only valid answers", () => {
    const answered = fly("precision-correct", "max");
    const passed = fly("precision-pass", "pass");
    const rows = Object.values(
      careerTotals(freshCareer(), [answered, passed]).categories,
    );
    expect(rows.reduce((n, item) => n + item.faced, 0)).toBe(14);
    expect(rows.reduce((n, item) => n + item.correct, 0)).toBe(7);
    expect(rows.reduce((n, item) => n + item.ranked, 0)).toBe(7);
    expect(rows.reduce((n, item) => n + item.rankedPoints, 0)).toBe(700);
  });

  it("unlocks all initial vessels and patches with reachable recorded outcomes", () => {
    const flights = Array.from({ length: 36 }, (_, i) =>
      fly("mastery-" + i, "max", false, 100 + i * 100),
    );
    const early = backfillCareer(flights.slice(0, 4));
    expect(shipUnlocked(early, "pathfinder")).toBe(true);
    expect(shipUnlocked(early, "voyager")).toBe(false);
    expect(shipUnlocked(early, "pulsar")).toBe(true);
    const career = backfillCareer(flights);
    for (const ship of SHIPS)
      expect(shipUnlocked(career, ship.id), ship.id).toBe(true);
    for (const patch of PATCHES)
      expect(career.patches[patch.id], patch.id).toBeDefined();
    expect(career.unlockedShips.voyager?.missionId).toBe("mastery-4");
  });
});
