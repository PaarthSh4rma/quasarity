import { z } from "zod";
export const CONTENT_VERSION = "content-4";
export const SCORING_VERSION = "editorial-1";
export const ContentVersionSchema = z.enum([
  "content-1",
  "content-2",
  "content-3",
  "content-4",
]);
export type ContentVersion = z.infer<typeof ContentVersionSchema>;
export const EntitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.string()),
  prominence: z.number().positive().nullable(),
  description: z.string().min(1),
  type: z.string(),
  attributes: z.record(z.string(), z.unknown()),
  relationships: z.array(z.string()),
  category: z.string().optional(),
  fuzzyAliases: z.array(z.string()).optional(),
  sourceIds: z.array(z.string()).optional(),
  datasetVersion: z.string().optional(),
  validAt: z.iso.date().optional(),
  reviewStatus: z.string().optional(),
});
export const SourceSchema = z.object({
  url: z.url().startsWith("https://"),
  title: z.string(),
  verified: z.iso.date(),
  license: z.string(),
});
const QuestionFields = {
  id: z.string(),
  category: z.string(),
  prompt: z.string(),
  hint: z.string(),
  source: SourceSchema,
  priorRationale: z.string(),
  validity: z.string(),
  difficulty: z.string(),
  templateId: z.string().optional(),
  templateVersion: z.number().int().positive().optional(),
  parameters: z.record(z.string(), z.unknown()).optional(),
  predicate: z.record(z.string(), z.unknown()).optional(),
  aliasOverrides: z.record(z.string(), z.array(z.string())).optional(),
  scope: z.record(z.string(), z.unknown()).nullable().optional(),
  sourceIds: z.array(z.string()).optional(),
  difficultyModel: z.string().optional(),
  difficultyRationale: z.string().optional(),
  coverage: z.string().optional(),
  reviewStatus: z.string().optional(),
  validationVersion: z.union([z.literal(1), z.literal(2)]).optional(),
  rarity: z
    .object({
      eligible: z.boolean(),
      reason: z.string(),
      signal: z
        .enum(["question-editorial-v1", "familiarity-context-v1"])
        .nullable(),
      regionalScope: z.string(),
    })
    .optional(),
  ambiguities: z
    .array(
      z.object({
        alias: z.string(),
        entityIds: z.array(z.string()),
        policy: z.string(),
      }),
    )
    .optional(),
};
export const QuestionSchema = z.object({
  ...QuestionFields,
  answers: z.array(EntitySchema).min(3),
});
export const QuestionRecordSchema = z.object({
  ...QuestionFields,
  answerIds: z.array(z.string()).min(3),
  priors: z.record(z.string(), z.number().positive().nullable()),
});
export const CanonicalEntitySchema = EntitySchema.omit({ prominence: true });
export const BundleSchema = z.object({
  version: z.enum(["content-2", "content-3", "content-4"]),
  schemaVersion: z.literal(2),
  scoringVersion: z.literal(SCORING_VERSION),
  compositionVersion: z.enum([
    "composition-2",
    "composition-3",
    "composition-4",
  ]),
  rulesetVersion: z.enum(["knowledge-2", "knowledge-3", "knowledge-4"]),
  checksum: z.string().regex(/^[a-f0-9]{64}$/),
  entities: z.array(CanonicalEntitySchema),
  questions: z.array(QuestionRecordSchema).min(7),
  legacyEntityMap: z.record(z.string(), z.string()),
  manifest: z
    .object({
      questionCount: z.number(),
      entityCount: z.number(),
      categoryCounts: z.record(z.string(), z.number()),
      flagshipCount: z.number().optional(),
      practiceCount: z.number().optional(),
    })
    .passthrough(),
});
export type Entity = z.infer<typeof EntitySchema>;
export type Question = z.infer<typeof QuestionSchema>;
// Future daily/wormhole boundaries only: no new player-facing modes are exposed.
export const ChallengeDescriptorSchema = z.object({
  schemaVersion: z.literal(1),
  seed: z.string().min(1),
  contentVersion: ContentVersionSchema,
  contentChecksum: z.string().length(64),
  scoringVersion: z.literal(SCORING_VERSION),
  compositionVersion: z.string(),
  rulesetVersion: z.string(),
  questionIds: z.array(z.string()).length(7),
  referenceDay: z.iso.date().optional(),
});
export type ChallengeDescriptor = z.infer<typeof ChallengeDescriptorSchema>;
