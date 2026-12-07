import { normalize } from "@outlier/shared";
import {
  BundleSchema,
  CONTENT_VERSION,
  QuestionSchema,
  type ContentVersion,
  type Question,
  type Entity,
} from "@outlier/knowledge-schema";
import type { z } from "zod";

type Bundle = z.infer<typeof BundleSchema>;
type IdentityLookup = (
  normalized: string,
  entityType?: string,
) => ReadonlySet<string> | undefined;
type Canonical = Omit<Entity, "prominence">;
type HistoricalIndex = Record<string, [category: string, rankedIds: string[]]>;

export let BUNDLE: Bundle;
export let SUPERNOVA_BUNDLE: Bundle;
export let IGNITION_BUNDLE: Bundle;
export let CANONICAL_ENTITIES: Canonical[] = [];
export let LEGACY_ENTITY_MAP: Record<string, string> = {};
export let QUESTIONS: Question[] = [];
export let SUPERNOVA_QUESTIONS: Question[] = [];
export let IGNITION_QUESTIONS: Question[] = [];
export let LEGACY_QUESTIONS: Question[] = [];
export let FLAGSHIP_QUESTIONS: Question[] = [];
export let OBSERVATORY_QUESTIONS: Question[] = [];
export let CONTENT_INITIALIZATION_MS = 0;
const canonicalIndex = new Map<string, Canonical>();
const indexes = new Map<ContentVersion, Map<string, Question>>();
const identities = new Map<ContentVersion, IdentityLookup>();
const bundles = new Map<ContentVersion, Bundle>();
const summaries = new Map<ContentVersion, HistoricalIndex>();

function loadQuestions(bundle: Bundle): Question[] {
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

function identityLookup(entities: Canonical[]): IdentityLookup {
  const knownNames = new Map<string, Set<string>>();
  const types = new Map(entities.map((e) => [e.id, e.type]));
  for (const e of entities)
    for (const name of [e.name, ...e.aliases]) {
      const normalized = normalize(name);
      const ids = knownNames.get(normalized) ?? new Set<string>();
      ids.add(e.id);
      knownNames.set(normalized, ids);
    }
  return (normalized, entityType) => {
    const ids = knownNames.get(normalized);
    return ids && entityType
      ? new Set([...ids].filter((id) => types.get(id) === entityType))
      : ids;
  };
}

export function registerContent(version: ContentVersion, raw: unknown) {
  if (indexes.has(version)) return;
  const start = performance.now();
  if (version === "content-1") {
    const legacy = raw as { questions: Array<{ id: string }> };
    LEGACY_QUESTIONS = legacy.questions.map((q) =>
      QuestionSchema.parse({
        ...q,
        templateId: "legacy." + q.id,
        validationVersion: 1,
      }),
    );
    indexes.set(version, new Map(LEGACY_QUESTIONS.map((q) => [q.id, q])));
    return;
  }
  const bundle = BundleSchema.parse(raw);
  if (bundle.version !== version) throw new Error("Unexpected content version");
  const questions = loadQuestions(bundle);
  const index = new Map(questions.map((q) => [q.id, q]));
  if (index.size !== questions.length)
    throw new Error("Duplicate question identifiers");
  indexes.set(version, index);
  bundles.set(version, bundle);
  identities.set(version, identityLookup(bundle.entities));
  if (version === "content-2") {
    IGNITION_BUNDLE = bundle;
    IGNITION_QUESTIONS = questions;
  } else if (version === "content-3") {
    SUPERNOVA_BUNDLE = bundle;
    SUPERNOVA_QUESTIONS = questions;
  } else {
    BUNDLE = bundle;
    QUESTIONS = questions;
    CANONICAL_ENTITIES = bundle.entities;
    LEGACY_ENTITY_MAP = bundle.legacyEntityMap;
    for (const entity of CANONICAL_ENTITIES)
      canonicalIndex.set(entity.id, entity);
    FLAGSHIP_QUESTIONS = questions.filter((q) => q.rarity?.eligible);
    OBSERVATORY_QUESTIONS = questions.filter((q) => !q.rarity?.eligible);
  }
  CONTENT_INITIALIZATION_MS += performance.now() - start;
  if (version === CONTENT_VERSION)
    performance.measure("outlier-content-registry", {
      start,
      end: performance.now(),
    });
}

export function hasContent(version: ContentVersion) {
  return indexes.has(version);
}

export function registerHistoricalIndex(
  version: ContentVersion,
  index: HistoricalIndex,
) {
  summaries.set(version, index);
}

export function questionCategory(id: string, version: ContentVersion) {
  return (
    indexes.get(version)?.get(id)?.category ?? summaries.get(version)?.[id]?.[0]
  );
}

export function historicalRanked(
  id: string,
  entity: string,
  version: ContentVersion,
) {
  return summaries.get(version)?.[id]?.[1].includes(entity) ?? false;
}

export function questionById(
  id: string,
  version: ContentVersion = CONTENT_VERSION,
): Question {
  const question = indexes.get(version)?.get(id);
  if (!question)
    throw new Error(`Unknown or unavailable ${version} question: ${id}`);
  return question;
}

export function canonicalEntity(id: string): Canonical | undefined {
  return canonicalIndex.get(LEGACY_ENTITY_MAP[id] ?? id);
}

export const knownEntityIds: IdentityLookup = (normalized, type) =>
  identities.get(CONTENT_VERSION)?.(normalized, type);

export function contentBundle(version: ContentVersion) {
  if (version === "content-1") return null;
  const bundle = bundles.get(version);
  if (!bundle) throw new Error(`Content unavailable: ${version}`);
  return bundle;
}

export function answerContext(version: ContentVersion) {
  return {
    knownEntityIds: (name: string, type?: string) =>
      identities.get(version === "content-1" ? "content-2" : version)?.(
        name,
        type,
      ),
  };
}
