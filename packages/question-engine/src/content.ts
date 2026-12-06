import { normalize } from "@outlier/shared";
import {
  BundleSchema,
  QuestionSchema,
  type ContentVersion,
  type Question,
  type Entity,
} from "@outlier/knowledge-schema";
import raw from "../../../data/generated/content-2.json";
import legacyRaw from "../../../data/bundles/content-1.json";
const initializationStart = performance.now();
export const BUNDLE = BundleSchema.parse(raw);
export const CANONICAL_ENTITIES = BUNDLE.entities;
export const LEGACY_ENTITY_MAP = BUNDLE.legacyEntityMap;
const canonicalIndex = new Map(CANONICAL_ENTITIES.map((e) => [e.id, e]));
export const QUESTIONS: Question[] = BUNDLE.questions.map((q) => ({
  ...q,
  answers: q.answerIds.map((id) => {
    const entity = canonicalIndex.get(id);
    if (!entity) throw new Error("Unknown canonical answer in bundle");
    return {
      ...entity,
      aliases: q.aliasOverrides?.[id] ?? entity.aliases,
      prominence: q.priors[id] ?? null,
    };
  }),
}));
export const LEGACY_QUESTIONS = legacyRaw.questions.map((q) =>
  QuestionSchema.parse({
    ...q,
    templateId: "legacy." + q.id,
    validationVersion: 1,
  }),
);
const indexes = {
  "content-1": new Map(LEGACY_QUESTIONS.map((q) => [q.id, q])),
  "content-2": new Map(QUESTIONS.map((q) => [q.id, q])),
};
if (indexes["content-2"].size !== QUESTIONS.length)
  throw new Error("Duplicate question identifiers");
export function questionById(
  id: string,
  version: ContentVersion = "content-2",
): Question {
  const q = indexes[version].get(id);
  if (!q) throw new Error(`Unknown ${version} question: ${id}`);
  return q;
}
export function canonicalEntity(
  id: string,
): Omit<Entity, "prominence"> | undefined {
  return canonicalIndex.get(LEGACY_ENTITY_MAP[id] ?? id);
}
// Registered known identities protect the validator from converting a valid entity in the wrong context.
const knownNames = new Map<string, Set<string>>();

for (const e of CANONICAL_ENTITIES)
  for (const alias of [e.name, ...e.aliases]) {
    const n = normalize(alias);
    const ids = knownNames.get(n) ?? new Set();
    ids.add(e.id);
    knownNames.set(n, ids);
  }
export function knownEntityIds(
  normalized: string,
  entityType?: string,
): ReadonlySet<string> | undefined {
  const ids = knownNames.get(normalized);
  return entityType && ids
    ? new Set(
        [...ids].filter((id) => canonicalIndex.get(id)?.type === entityType),
      )
    : ids;
}

export const CONTENT_INITIALIZATION_MS =
  performance.now() - initializationStart;
performance.measure("outlier-content-registry", {
  start: initializationStart,
  end: performance.now(),
});
