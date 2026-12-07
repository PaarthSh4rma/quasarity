import { z } from "zod";
import {
  ContentVersionSchema,
  SCORING_VERSION,
  type ContentVersion,
} from "@outlier/knowledge-schema";
import {
  composeNursery,
  contentBundle,
  questionById,
} from "@outlier/question-engine";
import type { Mission } from "./index";

export const DAILY_START = "2026-12-07";
export const UTC_DAY = 86_400_000;
export const OfficialDaySchema = z.iso
  .date()
  .refine((day) => day >= DAILY_START);
const LEGACY_CHECKSUM =
  "af45edcf45d54d1aef85724bb60f784637005459d084ce9aac690e3753fb7b14";

export const DailySchedule = [
  {
    from: DAILY_START,
    schedule: "daily-1",
    content: "content-4",
    checksum:
      "e2d04eaa296c16402e8f31b6dad80ef99a5a2e30dfc806e4b30a1998f0db5989",
    composition: "composition-4",
    rules: "knowledge-4",
    scoring: SCORING_VERSION,
  },
] as const;

export function utcDay(timestamp: number) {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export function shiftDay(day: string, shift: number) {
  return utcDay(Date.parse(day + "T00:00:00Z") + shift * UTC_DAY);
}

export const ChallengePlanSchema = z
  .strictObject({
    version: z.literal(1),
    content: ContentVersionSchema,
    checksum: z.string().regex(/^[a-f0-9]{64}$/),
    rules: z.string().regex(/^(knowledge-[234]|legacy-1)$/),
    composition: z.string().regex(/^(composition-[234]|legacy-1)$/),
    scoring: z.literal(SCORING_VERSION),
    mode: z.literal("explore"),
    duration: z.union([z.literal(25), z.null()]),
    order: z.array(z.string().min(1).max(120)).length(7),
  })
  .refine(
    (plan) => new Set(plan.order).size === 7,
    "Repeated challenge question",
  );

export type ChallengePlan = z.infer<typeof ChallengePlanSchema>;
const SharedScoreSchema = z
  .strictObject({
    score: z.number().int().min(0).max(700),
    correct: z.number().int().min(0).max(7),
  })
  .refine(({ score, correct }) => score <= correct * 100);
export const ChallengeTag = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("daily"),
    day: OfficialDaySchema,
    id: z.string().regex(/^daily-1:\d{4}-\d{2}-\d{2}$/),
    replay: z.boolean(),
  }),
  z.strictObject({
    kind: z.literal("wormhole"),
    id: z.string().regex(/^WH-[a-f0-9]{8}$/),
    reference: SharedScoreSchema,
  }),
]);
const WormholeSchema = z.strictObject({
  plan: ChallengePlanSchema,
  reference: SharedScoreSchema,
});
export type Wormhole = z.infer<typeof WormholeSchema>;
const MAX_TOKEN = 2400;

export function dailyDefinition(day: string) {
  const validDay = OfficialDaySchema.parse(day);
  const manifest = [...DailySchedule]
    .reverse()
    .find((entry) => validDay >= entry.from);
  if (!manifest) throw new Error("No official challenge exists for this date.");
  return { ...manifest, day: validDay, id: `${manifest.schedule}:${validDay}` };
}

export function dailyPlan(day: string): ChallengePlan {
  const definition = dailyDefinition(day);
  const bundle = contentBundle(definition.content);
  if (
    bundle?.checksum !== definition.checksum ||
    bundle.rulesetVersion !== definition.rules ||
    bundle.compositionVersion !== definition.composition
  )
    throw new Error("The official daily content does not match its manifest.");
  return {
    version: 1,
    content: definition.content,
    checksum: definition.checksum,
    rules: definition.rules,
    composition: definition.composition,
    scoring: definition.scoring,
    mode: "explore",
    duration: 25,
    order: composeNursery("quasarity:" + definition.id, [], "explore")
      .questionIds,
  };
}

function pins(content: ContentVersion) {
  const bundle = contentBundle(content);
  return {
    checksum: bundle?.checksum ?? LEGACY_CHECKSUM,
    rules: bundle?.rulesetVersion ?? "legacy-1",
    composition: bundle?.compositionVersion ?? "legacy-1",
  };
}

export function verifyChallengePlan(value: unknown) {
  const plan = ChallengePlanSchema.parse(value);
  const pinned = pins(plan.content);
  if (
    plan.checksum !== pinned.checksum ||
    plan.rules !== pinned.rules ||
    plan.composition !== pinned.composition
  )
    throw new Error("This challenge uses unsupported content or rules.");
  for (const id of plan.order) {
    const question = questionById(id, plan.content);
    if (
      (plan.content === "content-3" || plan.content === "content-4") &&
      !question.rarity?.eligible
    )
      throw new Error("A challenge question is outside the flagship bank.");
  }
  return plan;
}

export function createWormhole(mission: Mission): Wormhole {
  if (mission.phase !== "complete" || mission.mode !== "explore")
    throw new Error("Complete a flagship expedition to share a Wormhole.");
  return {
    plan: verifyChallengePlan({
      version: 1,
      ...pins(mission.contentVersion),
      content: mission.contentVersion,
      scoring: mission.scoringVersion,
      mode: "explore",
      duration: mission.duration,
      order: mission.questionIds,
    }),
    reference: {
      score: mission.results.reduce((total, round) => total + round.score, 0),
      correct: mission.results.filter((round) => round.verdict === "valid")
        .length,
    },
  };
}

export function encodeWormhole(value: Wormhole) {
  const json = JSON.stringify(WormholeSchema.parse(value));
  const bytes = new TextEncoder().encode(json);
  const token = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  if (token.length > MAX_TOKEN)
    throw new Error("Challenge exceeds the link size limit.");
  return token;
}

export function decodeWormhole(token: string) {
  if (!token || token.length > MAX_TOKEN || !/^[A-Za-z0-9_-]+$/.test(token))
    throw new Error("This Wormhole link is invalid or too long.");
  try {
    const binary = atob(token.replace(/-/g, "+").replace(/_/g, "/"));
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      Uint8Array.from(binary, (letter) => letter.charCodeAt(0)),
    );
    const decoded = WormholeSchema.parse(JSON.parse(text));
    if (encodeWormhole(decoded) !== token)
      throw new Error("Non-canonical challenge");
    return decoded;
  } catch {
    throw new Error(
      "This Wormhole link is malformed or uses unsupported rules.",
    );
  }
}

export function wormholeId(plan: ChallengePlan) {
  const key = JSON.stringify([
    plan.content,
    plan.checksum,
    plan.rules,
    plan.scoring,
    plan.composition,
    plan.mode,
    plan.duration,
    plan.order,
  ]);
  let hash = 2166136261;
  for (let index = 0; index < key.length; index++)
    hash = Math.imul(hash ^ key.charCodeAt(index), 16777619);
  return "WH-" + (hash >>> 0).toString(16).padStart(8, "0");
}
