import { z } from "zod";
export const CONTENT_VERSION = "content-1";
export const SCORING_VERSION = "editorial-1";
export const EntitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.string()),
  prominence: z.number().positive().nullable(),
  description: z.string().min(1),
  type: z.string(),
  attributes: z.record(z.string(), z.unknown()),
  relationships: z.array(z.string()),
});
export const QuestionSchema = z.object({
  id: z.string(),
  category: z.string(),
  prompt: z.string(),
  hint: z.string(),
  source: z.object({
    url: z.url().startsWith("https://"),
    title: z.string(),
    verified: z.iso.date(),
    license: z.string(),
  }),
  answers: z.array(EntitySchema).min(3),
  priorRationale: z.string(),
  validity: z.string(),
  difficulty: z.string(),
});
export type Entity = z.infer<typeof EntitySchema>;
export type Question = z.infer<typeof QuestionSchema>;
