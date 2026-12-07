import { z } from "zod";
import { ShipIdSchema } from "./ships";
import {
  ChallengeTag,
  dailyDefinition,
  dailyPlan,
  verifyChallengePlan,
  wormholeId,
  type ChallengePlan,
} from "./challenges";
export * from "./challenges";
export { ShipIdSchema, SHIP_IDS, type ShipId } from "./ships";
import {
  CONTENT_VERSION,
  SCORING_VERSION,
  ContentVersionSchema,
} from "@outlier/knowledge-schema";
import { validateAnswer } from "@outlier/answer-validator";
import { rarityScore } from "@outlier/scoring-engine";
import {
  questionById,
  composeNursery,
  BUNDLE,
  answerContext,
  contentBundle,
  hasContent,
  questionCategory,
} from "@outlier/question-engine";
export const ResultSchema = z.object({
  questionId: z.string(),
  verdict: z.enum(["valid", "invalid", "ambiguous", "passed", "timeout"]),
  answer: z.string().max(120),
  entityId: z.string().nullable(),
  score: z.number().int().min(0).max(100),
  method: z.string(),
  reason: z.string(),
  at: z.number().nonnegative(),
});
export const MissionSchema = z.object({
  id: z.string(),
  seed: z.string(),
  shipId: ShipIdSchema.optional(),
  challenge: ChallengeTag.optional(),
  contentVersion: ContentVersionSchema,
  contentChecksum: z.string().length(64).optional(),
  compositionVersion: z.string().optional(),
  rulesetVersion: z.string().optional(),
  selectionRelaxations: z.array(z.string()).optional(),
  scoringVersion: z.literal(SCORING_VERSION),
  phase: z.enum(["briefing", "active", "reveal", "complete"]),
  mode: z.enum(["explore", "practice"]),
  duration: z.union([z.literal(25), z.null()]),
  questionIds: z.array(z.string()).length(7),
  index: z.number().int().min(0).max(6),
  deadline: z.number().nonnegative().nullable(),
  results: z.array(ResultSchema).max(7),
  startedAt: z.number().nonnegative(),
});
export type Mission = z.infer<typeof MissionSchema>;
export type RoundResult = z.infer<typeof ResultSchema>;
export type Event =
  | { type: "start"; at: number }
  | { type: "next"; at: number }
  | { type: "submit"; at: number; answer: string; token: string }
  | { type: "pass" | "tick"; at: number; token: string };
export function createMission(
  seed: string,
  at: number,
  untimed = false,
  exposed: string[] = [],
  mode: Mission["mode"] = untimed ? "practice" : "explore",
): Mission {
  const selection = composeNursery(seed, exposed, mode);
  return {
    contentChecksum: BUNDLE.checksum,
    compositionVersion: selection.compositionVersion,
    rulesetVersion: BUNDLE.rulesetVersion,
    selectionRelaxations: selection.relaxations,
    id: seed,
    seed,
    contentVersion: CONTENT_VERSION,
    scoringVersion: SCORING_VERSION,
    phase: "briefing",
    mode,
    duration: untimed || mode === "practice" ? null : 25,
    questionIds: selection.questionIds,
    index: 0,
    deadline: null,
    results: [],
    startedAt: at,
  };
}
export function createChallengeMission(
  id: string,
  at: number,
  plan: ChallengePlan,
  challenge: NonNullable<Mission["challenge"]>,
): Mission {
  const verified = verifyChallengePlan(plan);
  return {
    id,
    seed: challenge.id,
    challenge,
    contentVersion: verified.content,
    contentChecksum:
      verified.content === "content-1" ? undefined : verified.checksum,
    compositionVersion:
      verified.content === "content-1" ? undefined : verified.composition,
    rulesetVersion:
      verified.content === "content-1" ? undefined : verified.rules,
    scoringVersion: verified.scoring,
    phase: "briefing",
    mode: "explore",
    duration: verified.duration,
    questionIds: verified.order,
    index: 0,
    deadline: null,
    results: [],
    startedAt: at,
  };
}

export function careerEligible(mission: Mission) {
  return (
    !mission.challenge ||
    (mission.challenge.kind === "daily" && !mission.challenge.replay)
  );
}

export function roundToken(m: Mission) {
  return `${m.id}:${m.index}`;
}
export function totalScore(m: Mission) {
  return m.results.reduce((sum, r) => sum + r.score, 0);
}
export function transition(m: Mission, event: Event): Mission {
  if (!Number.isFinite(event.at) || event.at < 0) return m;
  const activate = (): Mission => ({
    ...m,
    phase: "active",
    deadline: m.duration === null ? null : event.at + m.duration * 1000,
  });
  if (event.type === "start") return m.phase === "briefing" ? activate() : m;
  if (event.type === "next") {
    if (m.phase !== "reveal") return m;
    return m.index === 6
      ? { ...m, phase: "complete", deadline: null }
      : {
          ...m,
          index: m.index + 1,
          phase: "active",
          deadline: m.duration === null ? null : event.at + m.duration * 1000,
        };
  }
  if (m.phase !== "active" || event.token !== roundToken(m)) return m;
  const expired = m.deadline !== null && event.at >= m.deadline;
  if (event.type === "tick" && !expired) return m;
  if (event.type === "submit" && event.answer.length > 120) return m;
  const q = questionById(m.questionIds[m.index], m.contentVersion);
  const v =
    event.type === "submit" && !expired
      ? validateAnswer(event.answer, q, answerContext(m.contentVersion))
      : null;
  // Ambiguity is retryable and never awards points or consumes the round.
  if (v?.verdict === "ambiguous") return m;
  const entity = q.answers.find((a) => a.id === v?.entityId);
  const r: RoundResult = {
    questionId: q.id,
    verdict: expired
      ? "timeout"
      : event.type === "pass"
        ? "passed"
        : (v?.verdict ?? "invalid"),
    answer: event.type === "submit" ? event.answer : "",
    entityId: entity?.id ?? null,
    score: entity && v?.scoreEligible ? rarityScore(entity, q.answers) : 0,
    method: v?.method ?? "none",
    reason: expired
      ? "The response window closed."
      : event.type === "pass"
        ? "You passed this question."
        : (v?.reason ?? ""),
    at: event.at,
  };
  return { ...m, phase: "reveal", deadline: null, results: [...m.results, r] };
}
export function parseMission(value: unknown, deferred = false): Mission {
  const m = MissionSchema.parse(value);
  const indexed = deferred && !hasContent(m.contentVersion);
  const unique = new Set(m.questionIds);
  if (unique.size !== 7) throw new Error("Repeated questions");
  if (m.questionIds.some((id) => !questionCategory(id, m.contentVersion)))
    throw new Error("Unknown mission question");
  const pinned = indexed ? null : contentBundle(m.contentVersion);
  if (pinned && m.contentChecksum !== pinned.checksum)
    throw new Error("Mission content checksum mismatch");
  if (
    pinned &&
    (m.compositionVersion !== pinned.compositionVersion ||
      m.rulesetVersion !== pinned.rulesetVersion ||
      m.scoringVersion !== pinned.scoringVersion)
  )
    throw new Error("Unknown mission rules");
  if (
    !indexed &&
    (m.contentVersion === "content-3" || m.contentVersion === "content-4") &&
    m.questionIds.some(
      (id) =>
        questionById(id, m.contentVersion).rarity?.eligible !==
        (m.mode === "explore"),
    )
  )
    throw new Error("Mission question does not match mode eligibility");
  if (m.challenge) {
    if (m.mode !== "explore" || m.seed !== m.challenge.id)
      throw new Error("Challenge mission configuration mismatch");
    if (m.challenge.kind === "daily") {
      const definition = dailyDefinition(m.challenge.day);
      if (
        definition.id !== m.challenge.id ||
        definition.content !== m.contentVersion ||
        m.duration !== 25 ||
        (!indexed &&
          dailyPlan(m.challenge.day).order.some(
            (id, i) => id !== m.questionIds[i],
          ))
      )
        throw new Error("Daily mission differs from its official manifest");
    } else if (!indexed) {
      const bundle = contentBundle(m.contentVersion);
      const plan = verifyChallengePlan({
        version: 1,
        content: m.contentVersion,
        checksum:
          bundle?.checksum ??
          "af45edcf45d54d1aef85724bb60f784637005459d084ce9aac690e3753fb7b14",
        rules: bundle?.rulesetVersion ?? "legacy-1",
        composition: bundle?.compositionVersion ?? "legacy-1",
        scoring: m.scoringVersion,
        duration: m.duration,
        mode: m.mode,
        order: m.questionIds,
      });
      if (wormholeId(plan) !== m.challenge.id)
        throw new Error("Wormhole identity mismatch");
    }
  }
  const expected =
    m.phase === "complete" ? 7 : m.phase === "reveal" ? m.index + 1 : m.index;
  if (
    m.results.length !== expected ||
    (m.phase === "complete" && m.index !== 6) ||
    (m.phase === "briefing" && m.index !== 0)
  )
    throw new Error("Invalid mission position");
  if ((m.phase === "active" && m.duration !== null) !== (m.deadline !== null))
    throw new Error("Invalid deadline");
  for (let i = 0; i < m.results.length; i++) {
    const r = m.results[i];
    if (r.questionId !== m.questionIds[i]) throw new Error("Mismatched result");
    if (indexed && r.verdict === "valid") {
      if (!r.entityId) throw new Error("Missing valid answer");
      continue;
    }
    if (indexed) {
      if (r.score !== 0 || r.entityId !== null)
        throw new Error("Invalid zero-score result");
      continue;
    }
    const q = questionById(m.questionIds[i], m.contentVersion);
    const entity = q.answers.find((a) => a.id === r.entityId);
    if (r.verdict === "valid") {
      const v = validateAnswer(r.answer, q, answerContext(m.contentVersion));
      if (
        !entity ||
        v.entityId !== entity.id ||
        r.score !== rarityScore(entity, q.answers)
      )
        throw new Error("Invalid score");
    } else if (r.score !== 0 || r.entityId !== null)
      throw new Error("Invalid zero-score result");
  }
  return m;
}

export function isObservatory(mission: Mission) {
  return (
    (mission.contentVersion === "content-3" ||
      mission.contentVersion === "content-4") &&
    mission.mode === "practice"
  );
}

export function missionMaxScore(mission: Mission) {
  return isObservatory(mission) ? 420 : 700;
}

export function missionLabel(mission: Mission) {
  if (mission.challenge?.kind === "daily")
    return `Daily Expedition · ${mission.challenge.day}${mission.challenge.replay ? " · Replay" : ""}`;
  if (mission.challenge?.kind === "wormhole")
    return `Wormhole · ${mission.challenge.id}`;
  if (isObservatory(mission)) return "Observatory practice";
  if (mission.mode === "practice") return "Untimed practice";
  return mission.duration === null ? "Untimed expedition" : "25-second rounds";
}
