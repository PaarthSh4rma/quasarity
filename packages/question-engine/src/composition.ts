import type { ContentVersion, Question } from "@outlier/knowledge-schema";
import {
  QUESTIONS,
  FLAGSHIP_QUESTIONS,
  OBSERVATORY_QUESTIONS,
  SUPERNOVA_QUESTIONS,
  questionById,
} from "./content";
import { randomFromSeed } from "./random";
export type CompositionConstraints = {
  minimumCategories: number;
  maximumPerCategory: number;
  maximumPerTemplate: number;
  maximumExpert: number;
  recentWindow: number;
  previousOverlap: number;
  withinOverlap: number;
};
export const DEFAULT_CONSTRAINTS: CompositionConstraints = {
  minimumCategories: 5,
  maximumPerCategory: 2,
  maximumPerTemplate: 1,
  maximumExpert: 2,
  recentWindow: 28,
  previousOverlap: 0.65,
  withinOverlap: 0.55,
};
export const RELAXATION_ORDER = [
  "shrink-recent-window-to-seven",
  "relax-prior-answer-overlap",
  "relax-difficulty-balance",
  "relax-template-cap",
  "relax-category-balance",
  "allow-recent-and-within-overlap",
] as const;
const answerSets = new WeakMap<Question, Set<string>>();
function answerSet(q: Question) {
  let ids = answerSets.get(q);
  if (!ids) {
    ids = new Set(q.answers.map((e) => e.id));
    answerSets.set(q, ids);
  }
  return ids;
}
export function answerOverlap(a: Question, b: Question) {
  const aIds = answerSet(a),
    bIds = answerSet(b);
  let intersection = 0;
  for (const id of aIds) if (bIds.has(id)) intersection++;
  return intersection / (aIds.size + bIds.size - intersection);
}
export function composeExpedition(
  seed: string,
  exposed: string[] = [],
  configuration: Partial<CompositionConstraints> = {},
  pool: Question[] = QUESTIONS,
  version?: ContentVersion,
) {
  if (pool.length < 7)
    throw new Error("A playable bundle must have at least seven questions");
  const c = { ...DEFAULT_CONSTRAINTS, ...configuration };
  if (
    !Number.isInteger(c.minimumCategories) ||
    c.minimumCategories < 1 ||
    c.minimumCategories > 7 ||
    !Number.isInteger(c.maximumPerCategory) ||
    c.maximumPerCategory < 1 ||
    !Number.isInteger(c.maximumPerTemplate) ||
    c.maximumPerTemplate < 1 ||
    !Number.isInteger(c.maximumExpert) ||
    c.maximumExpert < 0 ||
    !Number.isInteger(c.recentWindow) ||
    c.recentWindow < 0 ||
    c.previousOverlap < 0 ||
    c.previousOverlap > 1 ||
    c.withinOverlap < 0 ||
    c.withinOverlap > 1
  )
    throw new Error("Invalid composition constraints");
  const random = randomFromSeed(seed);
  const tie = new Map(pool.map((q) => [q.id, random()]));
  const seen = new Set(exposed);
  const previous = exposed
    .slice(-7)
    .map((id) => {
      try {
        return questionById(id, version);
      } catch {
        return null;
      }
    })
    .filter((q): q is Question => !!q);
  const overlapCosts = new Map(
    pool.map((q) => {
      let sum = 0,
        max = 0;
      for (const p of previous) {
        const overlap = answerOverlap(q, p);
        sum += overlap;
        max = Math.max(max, overlap);
      }
      return [q.id, { sum, max }];
    }),
  );
  const availableCategories = new Set(pool.map((q) => q.category)).size;
  for (let stage = 0; stage <= 6; stage++) {
    const selected: Question[] = [];
    const categories = new Map<string, number>();
    const templates = new Map<string, number>();
    let experts = 0;
    const recent = new Set(exposed.slice(-(stage === 0 ? c.recentWindow : 7)));
    if (stage === 6 || c.recentWindow === 0) recent.clear();
    const minimum =
      stage >= 5
        ? Math.min(3, availableCategories)
        : Math.min(c.minimumCategories, availableCategories);
    for (let round = 0; round < 7; round++) {
      const requiredNewCategory = 7 - round <= minimum - categories.size;
      const candidates = pool.filter((q) => {
        if (selected.some((a) => a.id === q.id) || recent.has(q.id))
          return false;
        if (
          stage < 5 &&
          (categories.get(q.category) ?? 0) >= c.maximumPerCategory
        )
          return false;
        if (requiredNewCategory && categories.has(q.category)) return false;
        if (
          stage < 4 &&
          (templates.get(q.templateId ?? q.id) ?? 0) >= c.maximumPerTemplate
        )
          return false;
        if (
          stage < 3 &&
          q.difficulty === "expert" &&
          experts >= c.maximumExpert
        )
          return false;
        if (
          stage < 2 &&
          (overlapCosts.get(q.id)?.max ?? 0) >= c.previousOverlap
        )
          return false;
        if (
          stage < 6 &&
          selected.some((p) => answerOverlap(q, p) > c.withinOverlap)
        )
          return false;
        return true;
      });
      const costs = new Map(
        candidates.map((q) => [
          q.id,
          Number(seen.has(q.id)) * 100 +
            (categories.get(q.category) ?? 0) * 35 +
            (templates.get(q.templateId ?? q.id) ?? 0) * 40 +
            (overlapCosts.get(q.id)?.sum ?? 0) * 10 +
            (tie.get(q.id) ?? 0) * 15,
        ]),
      );
      candidates.sort(
        (a, b) =>
          (costs.get(a.id) ?? 0) - (costs.get(b.id) ?? 0) ||
          a.id.localeCompare(b.id),
      );
      const q = candidates[0];
      if (!q) break;
      selected.push(q);
      categories.set(q.category, (categories.get(q.category) ?? 0) + 1);
      templates.set(
        q.templateId ?? q.id,
        (templates.get(q.templateId ?? q.id) ?? 0) + 1,
      );
      if (q.difficulty === "expert") experts++;
    }
    if (selected.length === 7 && categories.size >= minimum)
      return {
        questionIds: selected.map((q) => q.id),
        relaxations: RELAXATION_ORDER.slice(0, stage),
        compositionVersion: "composition-2" as const,
        constraints: c,
      };
  }
  // Last resort remains deterministic and permits unlimited sessions, never duplicate rounds.
  return {
    questionIds: [...pool]
      .sort((a, b) => (tie.get(a.id) ?? 0) - (tie.get(b.id) ?? 0))
      .slice(0, 7)
      .map((q) => q.id),
    relaxations: [...RELAXATION_ORDER, "unconstrained-unique-fallback"],
    compositionVersion: "composition-2" as const,
    constraints: c,
  };
}
export function selectQuestions(
  seed: string,
  exposed: string[] = [],
  configuration: Partial<CompositionConstraints> = {},
) {
  return composeExpedition(seed, exposed, configuration).questionIds;
}

/** New expeditions keep their mode-specific pool even after every relaxation. */
export function composeNursery(
  seed: string,
  exposed: string[],
  mode: "explore" | "practice",
) {
  const pool = mode === "explore" ? FLAGSHIP_QUESTIONS : OBSERVATORY_QUESTIONS;
  const selection = composeExpedition(
    seed,
    exposed,
    {
      recentWindow:
        mode === "explore"
          ? Math.min(56, Math.floor((pool.length - 7) / 7) * 7)
          : 28,
      minimumCategories: 5,
      maximumPerCategory: 2,
      withinOverlap: 0.45,
    },
    pool,
  );
  return { ...selection, compositionVersion: "composition-4" as const };
}

/** Retain the V3 composition policy for reproducible archived simulations. */
export function composeSupernova(
  seed: string,
  exposed: string[],
  mode: "explore" | "practice",
) {
  const pool = SUPERNOVA_QUESTIONS.filter(
    (q) => q.rarity?.eligible === (mode === "explore"),
  );
  const selection = composeExpedition(
    seed,
    exposed,
    {
      recentWindow: mode === "explore" ? 14 : 28,
      minimumCategories: 5,
      maximumPerCategory: 2,
      withinOverlap: 0.45,
    },
    pool,
    "content-3",
  );
  return { ...selection, compositionVersion: "composition-3" as const };
}
