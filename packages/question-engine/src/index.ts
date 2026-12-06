import {
  QuestionSchema,
  CONTENT_VERSION,
  SCORING_VERSION,
} from "@outlier/knowledge-schema";
import raw from "../../../data/generated/questions.json";
export const QUESTIONS = raw.questions.map((q) => QuestionSchema.parse(q));
if (raw.version !== CONTENT_VERSION || raw.scoringVersion !== SCORING_VERSION)
  throw new Error("Unsupported content snapshot");
export function randomFromSeed(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function selectQuestions(seed: string, exposed: string[] = []) {
  const random = randomFromSeed(seed);
  const shuffled = [...QUESTIONS];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  shuffled.sort(
    (a, b) => Number(exposed.includes(a.id)) - Number(exposed.includes(b.id)),
  );
  const selected: typeof QUESTIONS = [];
  const categories = new Set<string>();
  for (const q of shuffled) {
    if (!categories.has(q.category)) {
      selected.push(q);
      categories.add(q.category);
    }
    if (selected.length === 7) break;
  }
  for (const q of shuffled) {
    if (selected.length === 7) break;
    if (!selected.includes(q)) selected.push(q);
  }
  return selected.map((q) => q.id);
}
export function questionById(id: string) {
  const q = QUESTIONS.find((q) => q.id === id);
  if (!q) throw new Error("Unknown question");
  return q;
}
