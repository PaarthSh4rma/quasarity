import { z } from "zod";
import { ContentVersionSchema } from "@outlier/knowledge-schema";
import {
  MissionSchema,
  parseMission,
  totalScore,
  isObservatory,
  type Mission,
} from "@outlier/game-engine";
import {
  canonicalEntity,
  LEGACY_ENTITY_MAP,
  questionById,
} from "@outlier/question-engine";
export const PlayerSchema = z.object({
  schemaVersion: z.literal(2),
  revision: z.number().int().nonnegative(),
  settings: z.object({ untimed: z.boolean(), reducedMotion: z.boolean() }),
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
    schemaVersion: 2,
    revision: 0,
    settings: { untimed: false, reducedMotion: false },
    mission: null,
    history: [],
    discoveries: {},
    exposed: [],
    bestScore: 0,
  };
}
export function parsePlayer(raw: unknown): Player {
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
      settings: { untimed: v.untimed, reducedMotion: false },
    };
  }
  if (
    typeof raw === "object" &&
    raw !== null &&
    "schemaVersion" in raw &&
    raw.schemaVersion === 1
  ) {
    const oldSchema = PlayerSchema.extend({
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
    old.history.forEach(parseMission);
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
    return parsePlayer({
      ...old,
      schemaVersion: 2,
      discoveries,
      legacyDiscoveryRecords: old.discoveries,
    });
  }
  const p = PlayerSchema.parse(raw);
  if (p.mission) parseMission(p.mission);
  p.history.forEach((m) => {
    parseMission(m);
    if (m.phase !== "complete") throw new Error("Incomplete history");
  });
  for (const [id, d] of Object.entries(p.discoveries)) {
    if (
      !canonicalEntity(id) ||
      (LEGACY_ENTITY_MAP[d.originalEntityId ?? id] ??
        d.originalEntityId ??
        id) !== id ||
      !questionById(d.questionId, d.contentVersion).answers.some(
        (a) => a.id === (d.originalEntityId ?? id),
      )
    )
      throw new Error("Unknown discovery");
  }
  p.exposed.forEach((id) => questionById(id));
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
  const history = completed
    ? [mission, ...player.history.filter((m) => m.id !== mission.id)].slice(
        0,
        50,
      )
    : player.history;
  return {
    ...player,
    mission,
    history,
    discoveries,
    exposed: [
      ...player.exposed.filter(
        (id) => !mission.results.some((r) => r.questionId === id),
      ),
      ...mission.results.map((r) => r.questionId),
    ].slice(-400),
    bestScore: isObservatory(mission)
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
export async function loadPlayer(): Promise<Player> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = d.transaction("player").objectStore("player").get("current");
    r.onsuccess = () => {
      try {
        resolve(r.result === undefined ? freshPlayer() : parsePlayer(r.result));
      } catch {
        reject(
          new Error(
            "Saved flight data could not be validated. It has been preserved until you choose recovery.",
          ),
        );
      }
    };
    r.onerror = () => reject(new Error("Unable to read saved data"));
  });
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
