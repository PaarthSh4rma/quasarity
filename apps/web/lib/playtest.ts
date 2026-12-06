import { z } from "zod";
import { ContentVersionSchema } from "@outlier/knowledge-schema";

const PREFIX = "quasarity-playtest:";
export const feedbackKinds = [
  ["rejected-answer", "A valid answer was rejected"],
  ["wording", "Ambiguous wording"],
  ["ranking", "Unfair rarity ranking"],
  ["repetition", "Repeated question"],
  ["ratings", "Enjoyment and difficulty"],
] as const;

const Observation = z
  .object({
    id: z.uuid(),
    contentVersion: ContentVersionSchema,
    questionId: z.string().max(160),
    kind: z.enum([
      "rejected-answer",
      "wording",
      "ranking",
      "repetition",
      "ratings",
      "first-answer",
    ]),
    note: z.string().trim().max(1000),
    enjoyment: z.coerce.number().int().min(1).max(5).optional(),
    difficulty: z.coerce.number().int().min(1).max(5).optional(),
  })
  .refine(
    (row) =>
      row.kind === "ratings"
        ? row.enjoyment !== undefined && row.difficulty !== undefined
        : row.note.length > 0,
    "Supply a note or both ratings.",
  );

export type PlaytestMode = "feedback" | "calibration" | null;

export function persistObservation(
  context: {
    contentVersion: z.infer<typeof ContentVersionSchema>;
    questionId: string;
  },
  form: FormData,
  calibration: boolean,
) {
  const ratings = form.get("kind") === "ratings";
  const row = Observation.parse({
    ...context,
    id: crypto.randomUUID(),
    kind: calibration ? "first-answer" : form.get("kind"),
    note: form.get("note") ?? "",
    ...(ratings && {
      enjoyment: form.get("enjoyment"),
      difficulty: form.get("difficulty"),
    }),
  });
  localStorage.setItem(PREFIX + row.id, JSON.stringify(row));
}

export function exportPlaytest() {
  const observations: z.infer<typeof Observation>[] = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!key?.startsWith(PREFIX)) continue;
    const record = Observation.parse(JSON.parse(localStorage.getItem(key)!));
    observations.push(record);
  }
  observations.sort((a, b) => a.id.localeCompare(b.id));
  return { schemaVersion: 1, observations };
}
