import { normalize } from "@outlier/shared";
import {
  BundleSchema,
  CONTENT_VERSION,
  QuestionSchema,
  type ContentVersion,
  type Question,
  type Entity,
} from "@outlier/knowledge-schema";
import raw from "../../../data/generated/content-4.json";
import supernovaRaw from "../../../data/generated/content-3.json";
import ignitionRaw from "../../../data/generated/content-2.json";
import legacyRaw from "../../../data/bundles/content-1.json";
const initializationStart = performance.now();
export const BUNDLE = BundleSchema.parse(raw);
export const SUPERNOVA_BUNDLE = BundleSchema.parse(supernovaRaw);
export const IGNITION_BUNDLE = BundleSchema.parse(ignitionRaw);
export const CANONICAL_ENTITIES = BUNDLE.entities;
export const LEGACY_ENTITY_MAP = BUNDLE.legacyEntityMap;
const canonicalIndex = new Map(CANONICAL_ENTITIES.map((e) => [e.id, e]));
function loadQuestions(bundle: typeof BUNDLE): Question[] {
  const entities = new Map(bundle.entities.map((e) => [e.id, e]));
  return bundle.questions.map((q) => ({
    ...q,
    answers: q.answerIds.map((id) => {
      const entity = entities.get(id);
      if (!entity) throw new Error("Unknown canonical answer in bundle");
      return {
        ...entity,
        aliases: q.aliasOverrides?.[id] ?? entity.aliases,
        prominence: q.priors[id] ?? null,
      };
    }),
  }));
}
export const QUESTIONS = loadQuestions(BUNDLE);
export const SUPERNOVA_QUESTIONS = loadQuestions(SUPERNOVA_BUNDLE);
export const IGNITION_QUESTIONS = loadQuestions(IGNITION_BUNDLE);
export const FLAGSHIP_QUESTIONS = QUESTIONS.filter((q) => q.rarity?.eligible);
export const OBSERVATORY_QUESTIONS = QUESTIONS.filter(
  (q) => !q.rarity?.eligible,
);
export const LEGACY_QUESTIONS = legacyRaw.questions.map((q) =>
  QuestionSchema.parse({
    ...q,
    templateId: "legacy." + q.id,
    validationVersion: 1,
  }),
);
const indexes = {
  "content-1": new Map(LEGACY_QUESTIONS.map((q) => [q.id, q])),
  "content-2": new Map(IGNITION_QUESTIONS.map((q) => [q.id, q])),
  "content-3": new Map(SUPERNOVA_QUESTIONS.map((q) => [q.id, q])),
  "content-4": new Map(QUESTIONS.map((q) => [q.id, q])),
};
if (
  indexes["content-4"].size !== QUESTIONS.length ||
  indexes["content-3"].size !== SUPERNOVA_QUESTIONS.length ||
  indexes["content-2"].size !== IGNITION_QUESTIONS.length
)
  throw new Error("Duplicate question identifiers");
export function questionById(
  id: string,
  version: ContentVersion = CONTENT_VERSION,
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
function identityLookup(entities: typeof CANONICAL_ENTITIES) {
  const knownNames = new Map<string, Set<string>>();
  const types = new Map(entities.map((e) => [e.id, e.type]));
  for (const e of entities)
    for (const name of [e.name, ...e.aliases]) {
      const normalized = normalize(name);
      const ids = knownNames.get(normalized) ?? new Set();
      ids.add(e.id);
      knownNames.set(normalized, ids);
    }
  return (
    normalized: string,
    entityType?: string,
  ): ReadonlySet<string> | undefined => {
    const ids = knownNames.get(normalized);
    return entityType && ids
      ? new Set([...ids].filter((id) => types.get(id) === entityType))
      : ids;
  };
}
export const knownEntityIds = identityLookup(CANONICAL_ENTITIES);
const legacyGeneratedIds = identityLookup(IGNITION_BUNDLE.entities);
const identityIndexes = {
  "content-1": legacyGeneratedIds,
  "content-2": legacyGeneratedIds,
  "content-3": identityLookup(SUPERNOVA_BUNDLE.entities),
  "content-4": knownEntityIds,
};
const pinnedBundles = {
  "content-1": null,
  "content-2": IGNITION_BUNDLE,
  "content-3": SUPERNOVA_BUNDLE,
  "content-4": BUNDLE,
};
export function contentBundle(version: ContentVersion) {
  return pinnedBundles[version];
}
export function answerContext(version: ContentVersion) {
  return { knownEntityIds: identityIndexes[version] };
}
export const CONTENT_INITIALIZATION_MS =
  performance.now() - initializationStart;
performance.measure("outlier-content-registry", {
  start: initializationStart,
  end: performance.now(),
});
