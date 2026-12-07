import "../../packages/question-engine/src/eager-content";
import { writeFileSync, mkdirSync } from "node:fs";
import { performance } from "node:perf_hooks";
import {
  composeExpedition,
  questionById,
  QUESTIONS,
} from "@outlier/question-engine";
const count = Number(process.argv[2] ?? 1000);
if (!Number.isInteger(count) || count < 1 || count > 100000)
  throw new Error("Choose 1–100000 expeditions");
let exposed: string[] = [];
let repeated = 0;
let adjacent = 0;
let previous: string[] = [];
let relaxationCount = 0;
const categories: Record<string, number> = {},
  templates: Record<string, number> = {},
  difficulty: Record<string, number> = {},
  relaxations: Record<string, number> = {};
const seen = new Set<string>();
const distinctCategoryCounts: Record<string, number> = {};
const start = performance.now();
for (let i = 0; i < count; i++) {
  const result = composeExpedition("ignition-simulation-1:" + i, exposed);
  if (result.relaxations.length) relaxationCount++;
  for (const r of result.relaxations)
    relaxations[r] = (relaxations[r] ?? 0) + 1;
  const qs = result.questionIds.map((id) => questionById(id));
  const categoryCount = new Set(qs.map((q) => q.category)).size;
  distinctCategoryCounts[categoryCount] =
    (distinctCategoryCounts[categoryCount] ?? 0) + 1;
  for (const q of qs) {
    if (seen.has(q.id)) repeated++;
    if (previous.includes(q.id)) adjacent++;
    seen.add(q.id);
    categories[q.category] = (categories[q.category] ?? 0) + 1;
    templates[q.templateId ?? q.id] =
      (templates[q.templateId ?? q.id] ?? 0) + 1;
    difficulty[q.difficulty] = (difficulty[q.difficulty] ?? 0) + 1;
  }
  previous = result.questionIds;
  exposed = [
    ...exposed.filter((id) => !previous.includes(id)),
    ...previous,
  ].slice(-400);
}
const output = {
  seed: "ignition-simulation-1",
  expeditions: count,
  rounds: count * 7,
  bundleQuestions: QUESTIONS.length,
  uniqueQuestionsSeen: seen.size,
  repeatRounds: repeated,
  repeatRate: repeated / (count * 7),
  adjacentRepeatedRounds: adjacent,
  categoryCounts: categories,
  difficultyCounts: difficulty,
  templateCounts: templates,
  maximumTemplateConcentration:
    Math.max(...Object.values(templates)) / (count * 7),
  distinctCategoriesPerExpedition: distinctCategoryCounts,
  expeditionsWithRelaxations: relaxationCount,
  relaxationCounts: relaxations,
  elapsedMs: performance.now() - start,
  environment: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
  },
  interpretation:
    "Synthetic deterministic exposure/composition simulation, not observed player behaviour. Repetition after finite-bank exhaustion is expected and never limits play.",
};
mkdirSync("docs/measurements", { recursive: true });
writeFileSync(
  "docs/measurements/ignition-simulation.json",
  JSON.stringify(output, null, 2) + "\n",
);
console.log(JSON.stringify(output, null, 2));
