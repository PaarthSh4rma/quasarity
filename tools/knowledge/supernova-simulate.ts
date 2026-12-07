import "../../packages/question-engine/src/eager-content";
import { readFileSync } from "node:fs";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
import { validateAnswer } from "@outlier/answer-validator";
import { rarityScore } from "@outlier/scoring-engine";
import {
  answerContext,
  answerOverlap,
  SUPERNOVA_BUNDLE as BUNDLE,
  composeSupernova,
  CONTENT_INITIALIZATION_MS,
  SUPERNOVA_QUESTIONS,
  questionById,
} from "@outlier/question-engine";

function increase(counts: Record<string, number>, key: string) {
  counts[key] = (counts[key] ?? 0) + 1;
}
function quantile(samples: number[], percentile: number) {
  return samples.sort((a, b) => a - b)[
    Math.ceil(samples.length * percentile) - 1
  ];
}
function simulate(count: number) {
  const elapsed: number[] = [];
  const covered = new Set<string>();
  const categories: Record<string, number> = {};
  const templates: Record<string, number> = {};
  const categoryDiversity: Record<string, number> = {};
  const relaxation: Record<string, number> = {};
  const missed = {
    prior7: 0,
    prior14: 0,
    prior28: 0,
    unranked: 0,
    similarPairs: 0,
  };
  let history: string[] = [];
  let flightsWithFallback = 0;
  const ceilings = { mostObvious: 0, mostObscure: 0 };
  for (let i = 0; i < count; i++) {
    const start = performance.now();
    const flight = composeSupernova(
      `supernova-benchmark:${i}`,
      history,
      "explore",
    );
    elapsed.push(performance.now() - start);
    const questions = flight.questionIds.map((id) =>
      questionById(id, "content-3"),
    );
    if (flight.relaxations.length) flightsWithFallback++;
    for (const level of flight.relaxations) increase(relaxation, level);
    increase(
      categoryDiversity,
      String(new Set(questions.map((q) => q.category)).size),
    );
    for (const [index, q] of questions.entries()) {
      covered.add(q.id);
      increase(categories, q.category);
      increase(templates, q.templateId ?? q.id);
      if (!q.rarity?.eligible) missed.unranked++;
      if (history.slice(-7).includes(q.id)) missed.prior7++;
      if (history.slice(-14).includes(q.id)) missed.prior14++;
      if (history.slice(-28).includes(q.id)) missed.prior28++;
      for (const prior of questions.slice(0, index))
        if (answerOverlap(q, prior) > 0.45) missed.similarPairs++;
      const scores = q.answers.map((a) => rarityScore(a, q.answers));
      ceilings.mostObvious += Math.min(...scores);
      ceilings.mostObscure += Math.max(...scores);
    }
    history = [
      ...history.filter((id) => !flight.questionIds.includes(id)),
      ...flight.questionIds,
    ].slice(-400);
  }
  return {
    count,
    rounds: count * 7,
    covered: covered.size,
    categories,
    templates,
    categoryDiversity,
    flightsWithFallback,
    relaxation,
    missed,
    syntheticScorePerFlight: {
      alwaysLowest: ceilings.mostObvious / count,
      alwaysHighest: ceilings.mostObscure / count,
    },
    samplingMs: { p50: quantile(elapsed, 0.5), p95: quantile(elapsed, 0.95) },
  };
}
const FLAGSHIP_QUESTIONS = SUPERNOVA_QUESTIONS.filter(
  (q) => q.rarity?.eligible,
);
const validationMs = Array.from({ length: 2000 }, (_, i) => {
  const q = FLAGSHIP_QUESTIONS[i % FLAGSHIP_QUESTIONS.length];
  const start = performance.now();
  if (
    validateAnswer(q.answers[0].name, q, answerContext("content-3")).verdict !==
    "valid"
  )
    throw new Error(q.id);
  return performance.now() - start;
});
const bytes = readFileSync("data/generated/content-3.json");
console.log(
  JSON.stringify(
    {
      measurement: {
        node: process.version,
        architecture: process.arch,
        platform: process.platform,
        conditions: "Local Node, no network, no simulated human behavior",
      },
      content: {
        checksum: BUNDLE.checksum,
        rawBytes: bytes.length,
        gzipBytes: gzipSync(bytes).length,
        brotliBytes: brotliCompressSync(bytes).length,
        registryInitializationMs: CONTENT_INITIALIZATION_MS,
        validationMs: {
          p50: quantile(validationMs, 0.5),
          p95: quantile(validationMs, 0.95),
        },
      },
      simulation: simulate(1000),
    },
    null,
    2,
  ),
);
