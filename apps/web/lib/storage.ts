import { z } from "zod";
import {
  CONTENT_VERSION,
  ContentVersionSchema,
} from "@outlier/knowledge-schema";
import {
  MissionSchema,
  parseMission,
  totalScore,
  careerEligible,
  OfficialDaySchema,
  isObservatory,
  type Mission,
  ShipIdSchema,
} from "@outlier/game-engine";
import {
  canonicalEntity,
  hasContent,
  questionCategory,
  LEGACY_ENTITY_MAP,
  questionById,
} from "@outlier/question-engine";
import {
  archiveFlights,
  awardFlight,
  backfillCareer,
  CareerSchema,
  freshCareer,
  shipUnlocked,
} from "@outlier/career-engine";
import {
  ContentUnavailable,
  ensureContent,
  ensureHistoricalIndex,
} from "./content";

const DailyFlightSummary = z.object({
  flightId: z.string().min(1).max(120),
  score: z.number().int().min(0).max(700),
  correct: z.number().int().min(0).max(7),
  completedAt: z.number().nonnegative(),
  discoveries: z.array(z.string()).max(7),
});
export const DailyRecordSchema = z
  .object({
    first: DailyFlightSummary,
    best: DailyFlightSummary,
    completions: z.number().int().positive(),
  })
  .refine(
    ({ first, best, completions }) =>
      best.score >= first.score &&
      first.score <= first.correct * 100 &&
      best.score <= best.correct * 100 &&
      (completions !== 1 || first.flightId === best.flightId),
  );
export type DailyRecord = z.infer<typeof DailyRecordSchema>;

export const PlayerSchema = z.object({
  schemaVersion: z.literal(4),
  daily: z.partialRecord(OfficialDaySchema, DailyRecordSchema),
  revision: z.number().int().nonnegative(),
  settings: z.object({
    untimed: z.boolean(),
    reducedMotion: z.boolean(),
    sound: z.boolean(),
  }),
  selectedShip: ShipIdSchema,
  career: CareerSchema,
  mission: MissionSchema.nullable(),
  history: z.array(MissionSchema).max(50),
  discoveries: z.record(
    z.string(),
    z.object({
      questionId: z.string(),
      at: z.number().nonnegative(),
      missionId: z.string(),
      contentVersion: ContentVersionSchema,
      originalEntityId: z.string().optional(),
    }),
  ),
  exposed: z.array(z.string()).max(1000),
  bestScore: z.number().int().min(0).max(700),
  legacyDiscoveryRecords: z
    .record(
      z.string(),
      z.object({
        questionId: z.string(),
        at: z.number(),
        missionId: z.string(),
      }),
    )
    .optional(),
});
export type Player = z.infer<typeof PlayerSchema>;
export function freshPlayer(): Player {
  return {
    schemaVersion: 4,
    daily: {},
    revision: 0,
    settings: { untimed: false, reducedMotion: false, sound: false },
    selectedShip: "pathfinder",
    career: freshCareer(),
    mission: null,
    history: [],
    discoveries: {},
    exposed: [],
    bestScore: 0,
  };
}
const LegacyPlayerSchema = PlayerSchema.omit({
  career: true,
  selectedShip: true,
  daily: true,
}).extend({
  schemaVersion: z.literal(2),
  settings: PlayerSchema.shape.settings.omit({ sound: true }),
});

function migrateVersionTwo(raw: unknown): Player {
  const legacy = LegacyPlayerSchema.parse(raw);
  legacy.history.forEach((mission) => parseMission(mission));
  if (legacy.history.some((mission) => mission.phase !== "complete"))
    throw new Error("Incomplete history");
  return {
    ...legacy,
    schemaVersion: 4,
    daily: {},
    settings: { ...legacy.settings, sound: false },
    selectedShip: "pathfinder",
    career: backfillCareer(legacy.history),
  };
}

export function parsePlayer(raw: unknown, deferred = false): Player {
  if (
    typeof raw === "object" &&
    raw !== null &&
    "schemaVersion" in raw &&
    raw.schemaVersion === 0
  ) {
    const v = z
      .object({ schemaVersion: z.literal(0), untimed: z.boolean() })
      .strict()
      .parse(raw);
    return {
      ...freshPlayer(),
      settings: { untimed: v.untimed, reducedMotion: false, sound: false },
    };
  }
  if (
    typeof raw === "object" &&
    raw !== null &&
    "schemaVersion" in raw &&
    raw.schemaVersion === 1
  ) {
    const oldSchema = LegacyPlayerSchema.extend({
      schemaVersion: z.literal(1),
      discoveries: z.record(
        z.string(),
        z.object({
          questionId: z.string(),
          at: z.number(),
          missionId: z.string(),
        }),
      ),
    });
    const old = oldSchema.parse(raw);
    if (old.mission) parseMission(old.mission);
    old.history.forEach((mission) => parseMission(mission));
    const discoveries: Player["discoveries"] = {};
    for (const [id, d] of Object.entries(old.discoveries)) {
      if (
        !questionById(d.questionId, "content-1").answers.some(
          (a) => a.id === id,
        )
      )
        throw new Error("Invalid legacy discovery");
      const canonical = LEGACY_ENTITY_MAP[id];
      if (!canonical) throw new Error("Unknown legacy identity");
      if (!discoveries[canonical] || d.at < discoveries[canonical].at)
        discoveries[canonical] = {
          ...d,
          contentVersion: "content-1",
          originalEntityId: id,
        };
    }
    return parsePlayer(
      {
        ...old,
        schemaVersion: 2,
        discoveries,
        legacyDiscoveryRecords: old.discoveries,
      },
      deferred,
    );
  }
  const source =
    typeof raw === "object" &&
    raw !== null &&
    "schemaVersion" in raw &&
    raw.schemaVersion === 2
      ? migrateVersionTwo(raw)
      : raw;
  const p = PlayerSchema.parse(
    typeof source === "object" &&
      source !== null &&
      "schemaVersion" in source &&
      source.schemaVersion === 3
      ? { ...source, schemaVersion: 4, daily: {} }
      : source,
  );
  if (p.mission) parseMission(p.mission, deferred);
  p.history.forEach((m) => {
    parseMission(m, deferred);
    if (m.phase !== "complete") throw new Error("Incomplete history");
  });
  for (const [id, d] of Object.entries(p.discoveries)) {
    if (
      !canonicalEntity(id) ||
      (LEGACY_ENTITY_MAP[d.originalEntityId ?? id] ??
        d.originalEntityId ??
        id) !== id ||
      (deferred && !hasContent(d.contentVersion)
        ? !questionCategory(d.questionId, d.contentVersion)
        : !questionById(d.questionId, d.contentVersion).answers.some(
            (a) => a.id === (d.originalEntityId ?? id),
          ))
    )
      throw new Error("Unknown discovery");
  }
  p.exposed.forEach((id) => questionById(id));
  if (!shipUnlocked(p.career, p.selectedShip))
    throw new Error("Selected vessel is locked");
  return p;
}
export function recordMission(player: Player, mission: Mission): Player {
  const discoveries = { ...player.discoveries };
  for (const r of mission.results)
    if (r.entityId && !discoveries[LEGACY_ENTITY_MAP[r.entityId] ?? r.entityId])
      discoveries[LEGACY_ENTITY_MAP[r.entityId] ?? r.entityId] = {
        questionId: r.questionId,
        at: r.at,
        missionId: mission.id,
        contentVersion: mission.contentVersion,
        originalEntityId: r.entityId,
      };
  const completed = mission.phase === "complete";
  const isNew =
    completed &&
    !player.history.some((flight) => flight.id === mission.id) &&
    !Object.hasOwn(player.career.archivedMissions, mission.id);
  const daily = { ...player.daily };
  const tag = mission.challenge;
  if (isNew && tag?.kind === "daily") {
    const summary = {
      flightId: mission.id,
      score: totalScore(mission),
      correct: mission.results.filter((result) => result.verdict === "valid")
        .length,
      completedAt: mission.results.at(-1)!.at,
      discoveries: Object.entries(discoveries)
        .filter(([, evidence]) => evidence.missionId === mission.id)
        .map(([id]) => id),
    };
    const prior = daily[tag.day];
    daily[tag.day] = prior
      ? {
          ...prior,
          best: summary.score > prior.best.score ? summary : prior.best,
          completions: prior.completions + 1,
        }
      : { first: summary, best: summary, completions: 1 };
  }
  const history = isNew
    ? [mission, ...player.history].slice(0, 50)
    : player.history;
  const career = isNew
    ? awardFlight(
        archiveFlights(player.career, player.history.slice(49)),
        history,
        mission,
      )
    : player.career;
  return {
    ...player,
    mission,
    history,
    career,
    daily,
    discoveries,
    exposed: [
      ...player.exposed.filter(
        (id) => !mission.results.some((r) => r.questionId === id),
      ),
      ...mission.results.map((r) => r.questionId),
    ].slice(-400),
    bestScore:
      isObservatory(mission) || !careerEligible(mission)
        ? player.bestScore
        : Math.max(player.bestScore, totalScore(mission)),
  };
}
let database: Promise<IDBDatabase> | null = null;
function db() {
  if (!database)
    database = new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open("outlier-flight", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("player");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(new Error("Device storage unavailable"));
      r.onblocked = () =>
        reject(new Error("Close other QUASARITY tabs to open device storage"));
    });
  return database;
}
const ContentReferences = z.object({
  schemaVersion: z.union([
    z.literal(0),
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
  ]),
  mission: z
    .object({
      contentVersion: ContentVersionSchema,
      phase: MissionSchema.shape.phase,
    })
    .nullish(),
  history: z
    .array(z.object({ contentVersion: ContentVersionSchema }))
    .max(50)
    .optional(),
  discoveries: z
    .record(
      z.string(),
      z.object({ contentVersion: ContentVersionSchema.optional() }),
    )
    .optional(),
});

export async function preparePlayer(raw: unknown, strict = false) {
  const snapshot = ContentReferences.parse(raw);
  const versions = new Set([
    snapshot.mission?.contentVersion,
    ...(snapshot.history ?? []).map((m) => m.contentVersion),
    ...Object.values(snapshot.discoveries ?? {}).map((d) => d.contentVersion),
  ]);
  versions.delete(undefined);
  versions.delete(CONTENT_VERSION);
  if (snapshot.schemaVersion === 1) versions.add("content-1");
  if (strict || snapshot.schemaVersion < 3) {
    await Promise.all([...versions].map((version) => ensureContent(version)));
  } else if (versions.size) {
    await ensureHistoricalIndex();
  }
  return parsePlayer(raw, !strict);
}

export async function loadPlayer(): Promise<Player> {
  const content = ensureContent();
  const storage = db().then(
    (database) =>
      new Promise<unknown>((resolve, reject) => {
        const r = database
          .transaction("player")
          .objectStore("player")
          .get("current");
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(new Error("Unable to read saved data"));
      }),
  );
  const [, raw] = await Promise.all([content, storage]);
  if (raw === undefined) return freshPlayer();
  try {
    return await preparePlayer(raw);
  } catch (error) {
    if (error instanceof ContentUnavailable) throw error;
    throw new Error(
      "Saved flight data could not be validated. It has been preserved until you choose recovery.",
      { cause: error },
    );
  }
}
export async function savePlayer(
  value: Player,
  reset = false,
): Promise<Player> {
  const d = await db();
  const next = { ...value, revision: value.revision + 1 };
  return new Promise((resolve, reject) => {
    const tx = d.transaction("player", "readwrite");
    const store = tx.objectStore("player");
    const r = store.get("current");
    let stale = false;
    r.onsuccess = () => {
      if (
        !reset &&
        r.result &&
        r.result.revision !== undefined &&
        r.result.revision !== value.revision
      ) {
        stale = true;
        tx.abort();
        return;
      }
      store.put(next, "current");
    };
    tx.oncomplete = () => resolve(next);
    tx.onabort = tx.onerror = () =>
      reject(
        new Error(
          stale
            ? "Another tab changed your flight. Reload to continue."
            : "Unable to save progress. Export your data before leaving.",
        ),
      );
  });
}
