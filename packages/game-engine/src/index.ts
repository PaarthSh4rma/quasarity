import { z } from "zod";
import {
  CONTENT_VERSION,
  SCORING_VERSION,
  ContentVersionSchema,
} from "@outlier/knowledge-schema";
import { validateAnswer } from "@outlier/answer-validator";
import { rarityScore } from "@outlier/scoring-engine";
import {
  questionById,
  composeExpedition,
  BUNDLE,
  knownEntityIds,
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
): Mission {
  const selection = composeExpedition(seed, exposed);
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
    mode: untimed ? "practice" : "explore",
    duration: untimed ? null : 25,
    questionIds: selection.questionIds,
    index: 0,
    deadline: null,
    results: [],
    startedAt: at,
  };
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
      ? validateAnswer(event.answer, q, { knownEntityIds })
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
export function parseMission(value: unknown): Mission {
  const m = MissionSchema.parse(value);
  const unique = new Set(m.questionIds);
  if (unique.size !== 7) throw new Error("Repeated questions");
  m.questionIds.forEach((id) => questionById(id, m.contentVersion));
  if (
    m.contentVersion === CONTENT_VERSION &&
    m.contentChecksum !== BUNDLE.checksum
  )
    throw new Error("Mission content checksum mismatch");
  if (
    m.contentVersion === CONTENT_VERSION &&
    (m.compositionVersion !== "composition-2" ||
      m.rulesetVersion !== "knowledge-2")
  )
    throw new Error("Unknown mission rules");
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
    const q = questionById(m.questionIds[i], m.contentVersion);
    if (r.questionId !== q.id) throw new Error("Mismatched result");
    const entity = q.answers.find((a) => a.id === r.entityId);
    if (r.verdict === "valid") {
      const v = validateAnswer(r.answer, q, { knownEntityIds });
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
