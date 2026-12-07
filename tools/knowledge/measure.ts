import "../../packages/question-engine/src/eager-content";
import { performance } from "node:perf_hooks";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
import os from "node:os";
import {
  QUESTIONS,
  CANONICAL_ENTITIES,
  composeExpedition,
  knownEntityIds,
  CONTENT_INITIALIZATION_MS,
} from "@outlier/question-engine";
import { validateAnswer, normalize } from "@outlier/answer-validator";
import { rarityScore } from "@outlier/scoring-engine";
import { createMission, transition, roundToken } from "@outlier/game-engine";
import { freshPlayer, recordMission } from "../../apps/web/lib/storage";
import corpus from "../../tests/validator-corpus.json" with { type: "json" };
const bytes = readFileSync("data/generated/content-2.json");
function measure(operation: () => void, repeats: number) {
  const samples = [];
  for (let i = 0; i < repeats; i++) {
    const start = performance.now();
    operation();
    samples.push(performance.now() - start);
  }
  samples.sort((a, b) => a - b);
  return {
    iterations: repeats,
    p50Ms: samples[Math.floor(samples.length * 0.5)],
    p95Ms: samples[Math.floor(samples.length * 0.95)],
    maxMs: samples.at(-1),
  };
}
let index = 0;
const parse = measure(() => {
  JSON.parse(bytes.toString());
}, 100);
const validation = measure(() => {
  const q = QUESTIONS[index++ % QUESTIONS.length];
  validateAnswer(q.answers.at(-1)!.name, q, { knownEntityIds });
}, 5000);
const sampling = measure(() => {
  composeExpedition(
    "measurement:" + index++,
    QUESTIONS.slice(-28).map((q) => q.id),
  );
}, 200);
let player = freshPlayer();
for (let j = 0; j < 50; j++) {
  let m = transition(createMission("persist-" + j, j * 100000, true), {
    type: "start",
    at: j * 100000 + 1,
  });
  for (let i = 0; i < 7; i++) {
    const q = QUESTIONS.find((q) => q.id === m.questionIds[i])!;
    m = transition(m, {
      type: "submit",
      answer: q.answers.at(-1)!.name,
      at: j * 100000 + 2,
      token: roundToken(m),
    });
    m = transition(m, { type: "next", at: j * 100000 + 3 });
  }
  player = recordMission(player, m);
}
let falseAcceptances = 0,
  falseRejections = 0,
  ambiguityMismatches = 0;
const failures = [];
for (const row of corpus) {
  const q = row.questionId
    ? QUESTIONS.find((q) => q.id === row.questionId)
    : QUESTIONS.find(
        (q) =>
          q.templateId === row.template &&
          JSON.stringify(q.parameters) === JSON.stringify(row.params),
      );
  if (!q) throw new Error("Missing corpus question");
  const result = validateAnswer(row.input, q, { knownEntityIds });
  if (result.verdict !== row.verdict) {
    failures.push({ ...row, actual: result.verdict });
    if (row.verdict === "valid") falseRejections++;
    else if (result.verdict === "valid") falseAcceptances++;
    else ambiguityMismatches++;
  }
}
let acceptedAliases = 0,
  expectedAmbiguities = 0,
  aliasFailures = 0;
for (const q of QUESTIONS)
  for (const a of q.answers)
    for (const name of [a.name, ...a.aliases]) {
      const expected = q.ambiguities?.some((x) => x.alias === normalize(name))
        ? "ambiguous"
        : "valid";
      const actual = validateAnswer(name, q, { knownEntityIds });
      if (expected === "ambiguous") expectedAmbiguities++;
      else acceptedAliases++;
      if (actual.verdict !== expected) aliasFailures++;
    }
const legacyBytes = readFileSync("data/bundles/content-1.json");
const report = {
  date: "2026-12-06",
  environment: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    cpu: os.cpus()[0]?.model,
    logicalCPUs: os.cpus().length,
  },
  bundle: {
    rawBytes: bytes.length,
    gzipBytes: gzipSync(bytes).length,
    brotliBytes: brotliCompressSync(bytes).length,
    legacyRawBytes: legacyBytes.length,
    legacyGzipBytes: gzipSync(legacyBytes).length,
    questions: QUESTIONS.length,
    canonicalEntities: CANONICAL_ENTITIES.length,
  },
  registryInitializationMs: CONTENT_INITIALIZATION_MS,
  jsonParsing: parse,
  answerValidation: validation,
  questionSampling: sampling,
  persistence: {
    completedMissions: player.history.length,
    discoveries: Object.keys(player.discoveries).length,
    jsonBytes: Buffer.byteLength(JSON.stringify(player)),
  },
  validatorCorpus: {
    cases: corpus.length,
    falseAcceptances,
    falseRejections,
    ambiguityMismatches,
    failures,
    acceptedCanonicalAndAliasCases: acceptedAliases,
    expectedAmbiguityCases: expectedAmbiguities,
    aliasFailures,
    interpretation:
      "Constructed adversarial/alias corpus only; not a real-world accuracy estimate.",
  },
  limitations:
    "Local Node process, warm operations, no browser transfer/throttling. Registry timing excludes module transfer and JS parse. No Lighthouse or Core Web Vitals claim.",
};
mkdirSync("docs/measurements", { recursive: true });
writeFileSync(
  "docs/measurements/ignition-performance.json",
  JSON.stringify(report, null, 2) + "\n",
);
const examples = [
  ...["rocky-worlds", "eec-founders"].map((id) =>
    QUESTIONS.find((q) => q.id === id)!,
  ),
  QUESTIONS.find((q) => q.templateId === "chem.group")!,
  QUESTIONS.find(
    (q) => q.templateId === "geo.region" && q.parameters?.region === "Africa",
  )!,
  QUESTIONS.find((q) => q.templateId === "math.divisors")!,
];
let text =
  "# Rarity evaluation — IGNITION\n\nDecision: retain editorial-1 numerical scoring. No player response data or context-calibrated popularity model demonstrates a better replacement. New priors remain explicitly estimated editorial anchors; missing and tied priors use neutral 60 and are displayed as Unranked.\n\nThe model preserves 20–100 min/max rank normalization among distinct known ranks, identical alias scores, deterministic ties and a 700-point expedition cap. Small sets force extreme endpoints; missing=60 can exceed a known common answer but never gets automatic 100. Global salience anchors are not question-specific response probabilities. Numeric reasoning questions currently have no defensible rarity model and remain neutral.\n\n";
for (const q of examples) {
  text +=
    "## " +
    q.prompt +
    "\n\n| Answer | Estimated score | Prior |\n| --- | ---: | --- |\n";
  for (const a of [...q.answers].sort(
    (a, b) => rarityScore(b, q.answers) - rarityScore(a, q.answers),
  ))
    text += `| ${a.name} | ${rarityScore(a, q.answers)} | ${a.prominence ?? "neutral; missing"} |\n`;
  text += "\n";
}
text +=
  "## Evaluation limits\n\nNo empirical calibration or player-percentage claim. The expanded anchor coverage is sparse; many questions are entirely neutral. Rarity strategy is weaker on numeric questions. Introducing surprisal without observed counts would merely re-express subjective assumptions, so no scoring-v2 formula is shipped. Existing content-1 question rankings and scores remain unchanged; historical alias validation is retained.\n\nValidation: 500 arbitrary prior-set invariant trials cover monotonic known ranks, bounds, missing priors, ties and alias equivalence. Representative data above is generated from the actual compiled bundle. Independent human salience acceptance remains pending.\n";
writeFileSync("docs/review/rarity-evaluation.md", text);
console.log(JSON.stringify(report, null, 2));
