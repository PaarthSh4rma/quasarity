import { z } from "zod";
import {
  isObservatory,
  careerEligible,
  ShipIdSchema,
  totalScore,
  type Mission,
  type ShipId,
} from "@outlier/game-engine";
import {
  hasContent,
  historicalRanked,
  LEGACY_ENTITY_MAP,
  questionById,
  questionCategory,
} from "@outlier/question-engine";
import { hasRarityEstimate, rarityTier } from "@outlier/scoring-engine";

const count = z.number().int().nonnegative();
const categoryTotals = z.object({
  faced: count,
  correct: count,
  ranked: count,
  rankedPoints: count,
  discoveries: z.record(z.string(), z.literal(true)),
});
const archiveTotals = z.object({
  flights: count,
  correct: count,
  propulsion: count,
  best: count.max(700),
  perfect: count,
  quasar: count,
  categories: z.record(z.string(), categoryTotals),
  tiers: z.record(z.string(), count),
  discoveries: z.record(z.string(), count.max(100)),
  observatory: z.object({ flights: count, correct: count }),
});
export type CareerTotals = z.infer<typeof archiveTotals>;
const awardRecord = z.object({
  definitionVersion: z.literal(1),
  missionId: z.string(),
  earnedAt: z.number().nonnegative(),
});
export const patchIds = [
  "first-light",
  "escape-velocity",
  "perfect-orbit",
  "cosmic-anomaly",
  "polymath",
  "the-astronomer",
  "beyond-the-obvious",
  "impossible-flight",
  "beyond-neptune",
] as const;
export type PatchId = (typeof patchIds)[number];
export const CareerSchema = z.object({
  archive: archiveTotals,
  archivedMissions: z.record(z.string(), z.literal(true)),
  patches: z.partialRecord(z.enum(patchIds), awardRecord),
  unlockedShips: z.partialRecord(ShipIdSchema, awardRecord),
});
export type Career = z.infer<typeof CareerSchema>;

const diversity = (c: CareerTotals, correct: number) =>
  Object.values(c.categories).filter((row) => row.correct >= correct).length;
const quasarEntities = (c: CareerTotals) =>
  Object.values(c.discoveries).filter((points) => points >= 96).length;

export const PATCHES: ReadonlyArray<{
  id: PatchId;
  name: string;
  requirement: string;
  qualifies: (totals: CareerTotals) => boolean;
}> = [
  {
    id: "first-light",
    name: "First Light",
    requirement: "Complete a flagship expedition.",
    qualifies: (c) => c.flights >= 1,
  },
  {
    id: "escape-velocity",
    name: "Escape Velocity",
    requirement: "Earn 400 propulsion in one flagship flight.",
    qualifies: (c) => c.best >= 400,
  },
  {
    id: "perfect-orbit",
    name: "Perfect Orbit",
    requirement: "Answer all seven flagship questions correctly in one flight.",
    qualifies: (c) => c.perfect >= 1,
  },
  {
    id: "cosmic-anomaly",
    name: "Cosmic Anomaly",
    requirement: "Earn one Quasar result on a flagship flight.",
    qualifies: (c) => c.quasar >= 1,
  },
  {
    id: "polymath",
    name: "Polymath",
    requirement:
      "Answer at least three questions correctly in each of six subjects.",
    qualifies: (c) => diversity(c, 3) >= 6,
  },
  {
    id: "the-astronomer",
    name: "The Astronomer",
    requirement:
      "Answer six Astronomy questions correctly and discover four distinct Astronomy entities.",
    qualifies: (c) =>
      (c.categories.Astronomy?.correct ?? 0) >= 6 &&
      Object.keys(c.categories.Astronomy.discoveries).length >= 4,
  },
  {
    id: "beyond-the-obvious",
    name: "Beyond the Obvious",
    requirement:
      "Record Legendary or Quasar results for ten distinct entities.",
    qualifies: (c) =>
      Object.values(c.discoveries).filter((points) => points >= 84).length >=
      10,
  },
  {
    id: "impossible-flight",
    name: "The Impossible Flight",
    requirement: "Earn a perfect rarity score of 700 in one flagship flight.",
    qualifies: (c) => c.best === 700,
  },
  {
    id: "beyond-neptune",
    name: "Beyond Neptune",
    requirement: "Accumulate 1,800 propulsion on completed flagship flights.",
    qualifies: (c) => c.propulsion >= 1800,
  },
];

export const SHIPS: ReadonlyArray<{
  id: ShipId;
  name: string;
  role: string;
  description: string;
  requirement: string;
  qualifies: (totals: CareerTotals) => boolean;
}> = [
  {
    id: "pathfinder",
    name: "Pathfinder",
    role: "Survey vessel",
    description:
      "A compact survey craft with twin outriggers and a forward observation canopy.",
    requirement: "Available from your first flight.",
    qualifies: () => true,
  },
  {
    id: "voyager",
    name: "Voyager",
    role: "Long-range vessel",
    description:
      "A slender survey hull with two swept radiators and a wide sensor span.",
    requirement:
      "Complete five flagship flights with at least 24 correct answers total.",
    qualifies: (c) => c.flights >= 5 && c.correct >= 24,
  },
  {
    id: "pulsar",
    name: "Pulsar",
    role: "High-energy vessel",
    description:
      "A split crescent built around an exposed central instrument ring.",
    requirement:
      "Earn six Quasar results across at least four distinct entities.",
    qualifies: (c) => c.quasar >= 6 && quasarEntities(c) >= 4,
  },
  {
    id: "singularity",
    name: "Singularity",
    role: "Deep-field vessel",
    description:
      "A wide delta silhouette with a dark observation core and a solar-lit rim.",
    requirement:
      "Discover 30 distinct entities and answer five questions correctly in each of six subjects.",
    qualifies: (c) =>
      Object.keys(c.discoveries).length >= 30 && diversity(c, 5) >= 6,
  },
];

export const FRONTIERS = [
  {
    id: "earthbound",
    name: "Earthbound",
    points: 0,
    description: "Survey work begins close to home.",
  },
  {
    id: "solar-voyager",
    name: "Solar Voyager",
    points: 200,
    description: "Your survey begins to reach across the Solar System.",
  },
  {
    id: "beyond-neptune",
    name: "Beyond Neptune",
    points: 1800,
    description: "The outer Solar System opens into a wider field.",
  },
  {
    id: "interstellar",
    name: "Interstellar Explorer",
    points: 4500,
    description: "Your record now spans the space between stars.",
  },
  {
    id: "galactic",
    name: "Galactic Pioneer",
    points: 9000,
    description: "Your surveys trace structures across the galaxy.",
  },
  {
    id: "quasar",
    name: "Quasar",
    points: 16000,
    description: "The farthest frontier on the career atlas.",
  },
] as const;

export function frontierFor(points: number) {
  return FRONTIERS.findLast((entry) => points >= entry.points) ?? FRONTIERS[0];
}

export function shipUnlocked(career: Career, ship: ShipId) {
  return ship === "pathfinder" || !!career.unlockedShips[ship];
}

export function freshCareer(): Career {
  return {
    archivedMissions: {},
    patches: {},
    unlockedShips: {},
    archive: {
      flights: 0,
      correct: 0,
      propulsion: 0,
      best: 0,
      perfect: 0,
      quasar: 0,
      categories: {},
      tiers: {},
      discoveries: {},
      observatory: { flights: 0, correct: 0 },
    },
  };
}

export function answerTier(score: number) {
  const tier = rarityTier(score);
  return tier === "Outlier" ? "Quasar" : tier;
}

export function roundRarity(
  mission: Mission,
  result: Mission["results"][number],
) {
  if (isObservatory(mission) || result.verdict !== "valid") return null;
  if (!hasContent(mission.contentVersion))
    return result.entityId &&
      historicalRanked(
        result.questionId,
        result.entityId,
        mission.contentVersion,
      )
      ? answerTier(result.score)
      : null;
  const q = questionById(result.questionId, mission.contentVersion);
  const answer = q.answers.find((a) => a.id === result.entityId);
  return answer && hasRarityEstimate(answer, q.answers)
    ? answerTier(result.score)
    : null;
}

function includeFlight(totals: CareerTotals, mission: Mission) {
  if (
    mission.phase !== "complete" ||
    (!isObservatory(mission) && !careerEligible(mission))
  )
    return;
  const correct = mission.results.filter((r) => r.verdict === "valid").length;
  if (isObservatory(mission)) {
    totals.observatory.flights++;
    totals.observatory.correct += correct;
    return;
  }
  const points = totalScore(mission);
  totals.flights++;
  totals.correct += correct;
  totals.propulsion += points;
  totals.best = Math.max(totals.best, points);
  if (correct === 7) totals.perfect++;
  for (const round of mission.results) {
    const subject = questionCategory(round.questionId, mission.contentVersion);
    if (!subject) throw new Error("Flight category unavailable");
    const category = (totals.categories[subject] ??= {
      faced: 0,
      correct: 0,
      ranked: 0,
      rankedPoints: 0,
      discoveries: {},
    });
    category.faced++;
    if (round.verdict !== "valid" || !round.entityId) continue;
    category.correct++;
    const id = LEGACY_ENTITY_MAP[round.entityId] ?? round.entityId;
    category.discoveries[id] = true;
    const tier = roundRarity(mission, round);
    const rankedScore = tier ? round.score : 0;
    totals.discoveries[id] = Math.max(totals.discoveries[id] ?? 0, rankedScore);
    if (tier) {
      category.ranked++;
      category.rankedPoints += round.score;
      totals.tiers[tier] = (totals.tiers[tier] ?? 0) + 1;
      if (tier === "Quasar") totals.quasar++;
    }
  }
}

export function careerTotals(career: Career, history: readonly Mission[]) {
  const totals = structuredClone(career.archive);
  const seen = new Set(Object.keys(career.archivedMissions));
  for (const mission of history) {
    if (seen.has(mission.id)) continue;
    seen.add(mission.id);
    includeFlight(totals, mission);
  }
  return totals;
}

export function archiveFlights(career: Career, evicted: readonly Mission[]) {
  if (!evicted.length) return career;
  const next = structuredClone(career);
  for (const mission of evicted) {
    if (
      mission.phase !== "complete" ||
      Object.hasOwn(next.archivedMissions, mission.id)
    )
      continue;
    next.archivedMissions[mission.id] = true;
    includeFlight(next.archive, mission);
  }
  return next;
}

function recordAwards(career: Career, totals: CareerTotals, flight: Mission) {
  const lastRound = flight.results.at(-1);
  if (
    !lastRound ||
    isObservatory(flight) ||
    !careerEligible(flight) ||
    flight.phase !== "complete"
  )
    return career;
  const record = {
    definitionVersion: 1 as const,
    missionId: flight.id,
    earnedAt: lastRound.at,
  };
  const patches = { ...career.patches };
  const unlockedShips = { ...career.unlockedShips };
  for (const patch of PATCHES)
    if (!patches[patch.id] && patch.qualifies(totals))
      patches[patch.id] = record;
  for (const ship of SHIPS)
    if (!shipUnlocked(career, ship.id) && ship.qualifies(totals))
      unlockedShips[ship.id] = record;
  return { ...career, patches, unlockedShips };
}

export function awardFlight(
  career: Career,
  history: readonly Mission[],
  flight: Mission,
) {
  return recordAwards(career, careerTotals(career, history), flight);
}

export function backfillCareer(history: readonly Mission[]) {
  const totals = freshCareer().archive;
  const seen = new Set<string>();
  const chronological = [...history].sort(
    (a, b) =>
      (a.results.at(-1)?.at ?? a.startedAt) -
        (b.results.at(-1)?.at ?? b.startedAt) || a.id.localeCompare(b.id),
  );
  let career = freshCareer();
  for (const flight of chronological) {
    if (seen.has(flight.id)) continue;
    seen.add(flight.id);
    includeFlight(totals, flight);
    career = recordAwards(career, totals, flight);
  }
  return career;
}

export function rarityDistribution(flight: Mission) {
  const tiers: Record<string, number> = {};
  for (const round of flight.results) {
    const tier = roundRarity(flight, round);
    if (tier) tiers[tier] = (tiers[tier] ?? 0) + 1;
  }
  return tiers;
}
