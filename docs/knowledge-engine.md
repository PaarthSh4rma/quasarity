# IGNITION knowledge engine — operating guide

The existing application is extended, not rebuilt. Normal compilation is offline. Data is generated from explicit predicates over locked source snapshots; no model invents facts or question answer sets.

## Reproduce locally

```sh
npm ci
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
npm run data:build
npm run check
.venv/bin/python -m pytest tools
npm run build
npm run test:e2e
npm run dev
```

Development uses http://localhost:3000 (`npm run dev -- --port 3100` if occupied). Production preview: `npm run preview`, http://127.0.0.1:4177. Browser tests start their own production preview; build first.

## Inspect and reproduce actual questions

```sh
npm run knowledge -- summary
npm run knowledge -- entity country:DEU
npm run knowledge -- questions --category Chemistry
npm run knowledge -- questions --template chem.group
npm run knowledge -- reproduce chem.group --parameters '{"group":18}'
npm run knowledge -- duplicates
npm run knowledge -- rejected --reason near_duplicate_answer_set --limit 5
npm run knowledge -- review
```

Copy an ID from `questions` to inspect its complete generated membership, provenance and ranking:

```sh
npm run knowledge -- question QUESTION_ID
npm run knowledge -- why QUESTION_ID element:10
```

`reproduce` reruns the parameter schema, eligibility, predicate and answer coverage from the pinned sources. It can inspect a structurally valid candidate that was globally rejected as a duplicate; `question` lists only accepted compiled questions. The readable review package is [ignition-sample.md](review/ignition-sample.md). Each active family has one deterministic complete-set sample; all require independent human acceptance.

## Acquisition is separate and explicit

```sh
python3 -m tools.knowledge.acquire countries
python3 -m tools.knowledge.acquire elements
```

These commands reacquire only the exact approved revision and checksum in data/sources.lock.json. They never silently fetch latest data, update licenses or change source versions. Normal development/tests/builds require no network for content. A new snapshot requires license/terms review, a new lock entry and review of source corrections before compilation.

## Extending the platform

1. Review actual source and content redistribution terms. Retain copyright/license notices, immutable snapshot URLs, sizes and SHA-256 digests.
2. Implement DatasetAdapter.validate_structure/normalize. Stable identities use country ISO alpha-3, element atomic number, integer value or frozen legacy namespaces. Missing values remain unknown; contradictory facts are quarantined. Relationships carry canonical IDs and a declared scope.
3. Register a Template with stable ID/version, parameter schema, scope, prompt, predicate, candidate enumeration, min/max size, heuristic difficulty and rationale, source and rarity strategy.
4. Use the composable predicate DSL (`all`, `any`, `not`, `eq`, `in`, `contains`, `range`, `prefix`, `suffix`, `mod`). Undefined attributes fail closed, including under negation. The complete eligible source universe is checked before answer selection.
5. Compile with `npm run data:build`, inspect machine-readable rejections and all changed review samples. Do not count unused registrations or cosmetic paraphrases as playable templates/questions.
6. Bump released content/rules/template versions for semantic changes, retain previous bundles and add migration/compatibility tests. Never replace a released bundle behind the same version/checksum.

IDs hash sorted semantic parameter JSON, template ID/version and the knowledge ruleset. Candidates use canonical, deterministic parameter enumeration (for example non-overlapping prime intervals and ordered divisor pairs); the compiler also rejects equal answer sets and Jaccard similarity >=0.8 or a one-answer difference. These gates do not replace human judgment of question quality.

The manifest records input code/data/curation checksums, source and template versions, category/difficulty/template distributions and rejection reasons. Content-2's SHA-256 checksum covers its canonical JSON payload excluding its own checksum field. Python's deterministic canonicalization is the build authority; typed runtime schemas validate the emitted contract.

## Rarity and validation

The numerical model remains editorial-1. Curated context-filtered salience anchors are subjective estimates. Missing and tied priors use neutral 60; the UI says Unranked when no differentiated prior exists. No popularity dataset or player frequencies are claimed. See [rarity evaluation](review/rarity-evaluation.md).

New validation uses canonical/explicit contextual aliases, domain-aware known identities, declared shared-name ambiguities and approved one-edit spelling corrections. Numeric contexts accept digit grouping and integral decimals, rejecting malformed groups, scientific notation and fractional values. Content-1 keeps its original validator so old results remain interpretable. The 32-case adversarial corpus and exhaustive generated alias checks are constructed regressions, not a general accuracy estimate.

An ambiguous submission consumes no round and awards no points. Its original deadline continues. A retry at or after that deadline is a timeout. No clarification extends time; the normal stale-token and single-resolution guards still apply.

## Composition and future modes

Default seven-round constraints: at least five categories when feasible; at most two questions/category; at most one/template; at most two expert questions; 28 recent question exclusions; previous-answer Jaccard overlap <0.65; within-flight overlap <=0.55. All history-dependent choices remain deterministic for the same seed, history, bundle and config.

Relaxation order: shrink question recency to seven, relax previous answer-set overlap, relax difficulty cap, relax template cap, relax category balance to three, permit recent and within-flight overlap, finally select seven unique seeded questions. The final fallback never creates a play quota. It applies only if the stricter stages cannot form a complete expedition. Exposures are recent-ordered and capped at 400; the simulator reports actual relaxation/repetition distributions.

```sh
npm run simulate -- 1000
TSX_TSCONFIG_PATH=apps/web/tsconfig.json node --import tsx tools/knowledge/measure.ts
```

ChallengeDescriptorSchema pins seed, content/checksum, scoring, composition, rules, selected IDs and optional reference day. It prepares Daily/Wormhole boundaries; neither mode is exposed or claimed complete.

## Persistence compatibility

IndexedDB store/version stays compatible. Player schema 1 migrates to schema 2, converting discovery keys through an explicit legacy-to-canonical map while retaining full original discovery records, original entity ID, original content version and discovery time. Mission IDs, questions, deadlines and scores are unchanged. Old active/reveal/completed missions use the retained content-1 registry and validator. New missions require the exact content-2 checksum and rules/composition versions. Unknown/incompatible saves are preserved behind recovery rather than silently reinterpreted.

Future content versions need a retained registry plus an explicit migration for exposure/discovery references. Unsupported content never resumes against current questions. Local scores remain unverified and editable; this is not competitive anti-cheat.
