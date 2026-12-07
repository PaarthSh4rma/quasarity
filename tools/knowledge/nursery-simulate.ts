import "../../packages/question-engine/src/eager-content";
import { readFileSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
import {
  answerContext,
  answerOverlap,
  BUNDLE,
  composeNursery,
  CONTENT_INITIALIZATION_MS,
  FLAGSHIP_QUESTIONS,
  questionById,
  randomFromSeed,
} from "@outlier/question-engine";
import { CONTENT_VERSION } from "@outlier/knowledge-schema";
import { validateAnswer } from "@outlier/answer-validator";
import { rarityScore } from "@outlier/scoring-engine";

function add(counts: Record<string, number>, key: string) {
  counts[key] = (counts[key] ?? 0) + 1;
}
function timings(ms: number[]) {
  ms.sort((a, b) => a - b);
  return {
    p50: ms[Math.ceil(ms.length * 0.5) - 1],
    p95: ms[Math.ceil(ms.length * 0.95) - 1],
  };
}

const numberOfFlights = 1000;
const seed = "stellar-nursery-benchmark";
const random = randomFromSeed(seed + ":valid");
const windows = [7, 14, 28, 56, 140] as const;
const repeatedRounds: Record<number, number> = Object.fromEntries(
  windows.map((n) => [n, 0]),
);
const categories: Record<string, number> = {};
const templates: Record<string, number> = {};
const difficulties: Record<string, number> = {};
const categoryDiversity: Record<string, number> = {};
const exposure: Record<string, number> = {};
const relaxations: Record<string, number> = {};
const synthetic = { alwaysObvious: 0, alwaysMaximum: 0, randomValid: 0 };
const sampleTimes: number[] = [];
const previousRounds: string[] = [];
let visited: string[] = [];
let flightsWithFallback = 0;
let unrankedRounds = 0;
let similarPairs = 0;
let maximumWithinFlightOverlap = 0;
for (let i = 0; i < numberOfFlights; i++) {
  const begin = performance.now();
  const flight = composeNursery(seed + ":" + i, visited, "explore");
  sampleTimes.push(performance.now() - begin);
  const chosen = flight.questionIds.map((id) => questionById(id));
  add(categoryDiversity, String(new Set(chosen.map((q) => q.category)).size));
  if (flight.relaxations.length) flightsWithFallback++;
  for (const relaxation of flight.relaxations) add(relaxations, relaxation);

  for (const [index, question] of chosen.entries()) {
    add(categories, question.category);
    add(templates, question.templateId ?? question.id);
    add(difficulties, question.difficulty);
    add(exposure, question.id);
    if (!question.rarity?.eligible) unrankedRounds++;
    for (const window of windows)
      if (previousRounds.slice(-window).includes(question.id))
        repeatedRounds[window]++;
    previousRounds.push(question.id);
    for (const earlier of chosen.slice(0, index)) {
      const overlap = answerOverlap(earlier, question);
      maximumWithinFlightOverlap = Math.max(
        maximumWithinFlightOverlap,
        overlap,
      );
      if (overlap > 0.45) similarPairs++;
    }
    const points = question.answers.map((answer) =>
      rarityScore(answer, question.answers),
    );
    synthetic.alwaysObvious += Math.min(...points);
    synthetic.alwaysMaximum += Math.max(...points);
    synthetic.randomValid += points[Math.floor(random() * points.length)];
  }
  visited = [
    ...visited.filter((id) => !flight.questionIds.includes(id)),
    ...flight.questionIds,
  ].slice(-400);
}

const answerTimes = Array.from({ length: 2000 }, (_, index) => {
  const question = FLAGSHIP_QUESTIONS[index % FLAGSHIP_QUESTIONS.length];
  const sample = question.answers[index % question.answers.length];
  const start = performance.now();
  if (
    validateAnswer(sample.name, question, answerContext(CONTENT_VERSION))
      .entityId !== sample.id
  ) {
    throw new Error(
      `Validation benchmark failed for ${question.id} / ${sample.name}`,
    );
  }
  return performance.now() - start;
});
const file = readFileSync("data/generated/content-4.json");
console.log(
  JSON.stringify(
    {
      seed,
      conditions:
        "Local Node, sequential stock runtime sampler, no network or human behaviour.",
      environment: {
        node: process.version,
        arch: process.arch,
        platform: process.platform,
      },
      content: {
        checksum: BUNDLE.checksum,
        rawBytes: file.length,
        gzipBytes: gzipSync(file).length,
        brotliBytes: brotliCompressSync(file).length,
        registryInitializationMs: CONTENT_INITIALIZATION_MS,
        validationMs: timings(answerTimes),
      },
      simulation: {
        flights: numberOfFlights,
        rounds: numberOfFlights * 7,
        unique: Object.keys(exposure).length,
        categories,
        templates,
        difficulties,
        categoryDiversity,
        repeatedRounds,
        unrankedRounds,
        maximumWithinFlightOverlap,
        similarPairs,
        flightsWithFallback,
        relaxations,
        exposure,
        syntheticMeanFlightScore: Object.fromEntries(
          Object.entries(synthetic).map(([k, v]) => [k, v / numberOfFlights]),
        ),
        samplingMs: timings(sampleTimes),
      },
    },
    null,
    2,
  ),
);
