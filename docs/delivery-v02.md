# V0.2 IGNITION — local engineering delivery

Date: 2026-12-06. Branch: `codex/ignition-knowledge`. Status: functioning local knowledge engine integrated into the existing game. **New generated content is automatically validated and awaits independent human factual/editorial acceptance.** No V0.2 public push, hosting deployment or complete V1/release-ready claim.

## Exact content inventory

- **380 playable questions**: ten retained original regression fixtures plus 370 predicate-compiled questions.
- **9 categories.** New expansion is concentrated in three domains; six legacy categories remain sparse.
- **26 active substantive generated template families**, from 27 registrations. `math.common-divisors` contributes zero accepted questions because its candidates duplicate existing answer coverage; it is not counted as active.
- **1349 canonical entities**: 193 corrected UN-member country entries, 118 elements, 1,000 computed integers and 38 frozen legacy entities. **494 distinct entities are currently discoverable** through accepted questions; the remaining integers form the bounded computational/identity universe.
- Content `content-2`, schema 2, scoring editorial-1, rules knowledge-2, composition-2. Checksum: `1245e6e866c0b62f8e1d0c5194da75521e402b42ad9a3a156c7dee06a0671917`.
- Difficulty: 110 general, 179 intermediate, 91 expert, all explicitly heuristic and not calibrated with player data.

| Category | Accepted questions |
| --- | ---: |
| Astronomy | 2 |
| Chemistry | 60 |
| Geography | 212 |
| History | 1 |
| Literature | 1 |
| Mathematics | 100 |
| Nature | 1 |
| Science | 1 |
| Technology | 2 |

## Template distribution

These families build prompts and complete answer sets together from typed semantic parameters and declared predicates. Candidate variation is not counted as a new template. The original ten explicit families remain regression fixtures.

| Generated template family | Accepted questions |
| --- | ---: |
| geo.region | 5 |
| geo.subregion | 23 |
| geo.landlocked | 3 |
| geo.initial | 20 |
| geo.capital-initial | 19 |
| geo.name-length | 9 |
| geo.shared-border | 74 |
| geo.region-capital | 30 |
| geo.regional-prefix | 29 |
| chem.period | 6 |
| chem.group | 17 |
| chem.series | 2 |
| chem.symbol-length | 1 |
| chem.symbol-initial | 17 |
| chem.name-initial | 2 |
| chem.period-parity | 12 |
| chem.period-symbol | 3 |
| math.primes | 3 |
| math.divisors | 46 |
| math.prime-factors | 32 |
| math.common-divisors | 0 |
| math.perfect-powers | 3 |
| math.triangular | 2 |
| math.pentagonal | 2 |
| math.hexagonal | 2 |
| math.fibonacci | 2 |
| math.pythagorean-leg | 6 |

## Answer-set distribution and quality gates

Minimum 3, median 5, mean 6.92, maximum 54 valid canonical answers. Each set is complete relative to its declared eligible snapshot, not an unsupported claim of real-world dataset exhaustiveness.

| Answers in set | Questions |
| --- | ---: |
| 10 | 14 |
| 11 | 7 |
| 12 | 4 |
| 13 | 3 |
| 14 | 3 |
| 15 | 3 |
| 16 | 9 |
| 17 | 4 |
| 18 | 4 |
| 21 | 2 |
| 25 | 3 |
| 26 | 1 |
| 29 | 1 |
| 3 | 94 |
| 32 | 2 |
| 35 | 1 |
| 4 | 74 |
| 44 | 1 |
| 46 | 1 |
| 5 | 42 |
| 54 | 1 |
| 6 | 45 |
| 7 | 23 |
| 8 | 21 |
| 9 | 17 |

The compiler attempted **909 generated candidates**, accepted 370 and rejected **539 (59.3%)**. Reasons: 330 too small, two too large, 82 exact answer-set duplicates, 125 near duplicates. No exact or threshold-near duplicate survives in the accepted bundle. Near detection uses Jaccard >=0.8 or a one-answer difference; this is a conservative automated check, not proof of human-perceived novelty. Full machine-readable reasons/parameters/related IDs are in data/generated/rejections.json.

Eligibility checks include typed parameters, source/license/version availability, required attributes over the complete eligible universe, temporal alignment, predicate execution, min/max size, canonical uniqueness, explicit alias collision policy, difficulty/rarity metadata and prompt/set deduplication. Undefined fields fail closed even under negation. Malformed-source fixtures and contradiction cases are tested.

## Data sources, licensing and factual coverage

- Country snapshot: mledoze/countries revision `5d15c0ff8c87ef2f1f8e944093522d4b2de2dd5b`, snapshot 2026-11-17, ODbL 1.0. The country-derived compiled database carries required attribution/share-alike notices and an unrestricted download in the static export.
- Element snapshot: Paul Köhler / komed3/periodic-table revision `9ef4cc259d74d250954ccd675be5b15ad5d1329d`, snapshot 2026-11-23, MIT; full notice retained. Source images, summaries and uncertain physical-property questions are not bundled into gameplay.
- Integers: original bounded computation, version integer-predicates-1, complete over positive integers 1–1000 for the declared predicates. No external mathematics database is copied.
- Ten original authored sets and references are retained byte-for-byte in content-1; new canonical mappings do not rewrite historical answers or scores.

Actual source/license terms were checked before acquisition. Network acquisition is separate from deterministic compilation. Every downloaded source/license/README has an immutable URL and SHA-256 in data/sources.lock.json; code/curation fingerprints are recorded in the manifest. Wikidata CC0 and NASA resources were evaluated; no new unverified bulk snapshot was manufactured or inferred from restricted network access.

Found source defects were handled explicitly: erroneous Vatican UN-member status excluded using the UN observer-state source; an asymmetric Sri Lanka/India border quarantined; overseas/dependent-territory border models and geopolitical target ambiguities excluded; chemical layout groups 19/20 not treated as IUPAC groups; physical-state/discovery/block observations kept as reported metadata and not question facts. See [source evaluation](review/source-evaluation.md) and data/curated/source-decisions.json. Acquisition/checking is not independent factual acceptance.

## Runtime behavior and compatibility

The application and original space identity are retained. Expanded questions feed the real seven-round timed/untimed engine, answer reveals, reports, alternatives, Codex, history and atlas. Predicate-specific explanations show actual qualifying facts, such as an integer quotient or the capital behind a country answer. No new fake modes or administration UI are exposed.

Player schema 1 migrates to 2 with explicit canonical discovery mappings and full original discovery records preserved. Interrupted and historical content-1 missions use their original data, validator, scoring and deadlines; new missions pin the exact content-2 checksum and rules. Original seven-round maximum remains 700. Unknown versions remain intentional recovery cases rather than substitution against current questions. Future content updates must retain registries and add explicit migrations.

The validator separates canonical/contextual aliases, domain-specific known identities, approved one-edit corrections and declared homonyms. `Congo` remains ambiguous even when only one possible interpretation happens to be eligible. Clarification consumes no round, awards no score and never extends the original deadline. At expiry, timeout wins. Numeric input rules accept correctly grouped integers and integral decimals but reject malformed groups, scientific notation and fractions.

## Scoring evaluation

No revised numerical scoring model was justified. Editorial-1 remains deterministic with rank normalization, stable aliases/ties and neutral missing-prior fallback. Context-filtered editorial anchors are hypotheses, not question-specific response probabilities or popularity measurements. **316 of 380 questions have no differentiated prior**; the player sees Unranked and an explicit neutral 60-point explanation. Rare-answer strategy remains weaker on these questions, especially mathematics. This is a disclosed limitation rather than invented rarity data.

[Representative scoring evaluation](review/rarity-evaluation.md) includes ranked answers and edge-case assumptions. Five hundred arbitrary prior-set invariant trials cover bounds, monotonic known ranks, ties, fallback and alias equivalence. Historical challenge scores remain unchanged.

## Expedition simulation

Tool: actual runtime composition engine, seed `ignition-simulation-1`, 1,000 sequential expeditions / 7,000 rounds, recent-ordered history capped at 400. All **380** questions appeared; **0** adjacent question repeats. Overall repeat rate **94.57%** after finite-bank exhaustion is expected, not a player behavior statistic or a claim of unlimited unique facts.

Category diversity: five categories in 57 flights, six in 51, seven in 892. Maximum single-template concentration: 6.93%. Difficulty totals: general 4,626, intermediate 1,510, expert 864. Category totals and full per-template distribution are in [simulation JSON](measurements/ignition-simulation.json).

989 flights used the first documented relaxation (recency 28 → seven) because sparse legacy categories could not sustain the wider window; no later relaxation was needed in this run. Other tests deliberately exhaust tiny pools and validate later/final deterministic fallback. Default configurable caps govern category, difficulty, template, recent questions and answer-set overlap; gameplay never stops because content is exhausted.

The initial sampler measured 10,096.58 ms for 100 flights before overlap caching. The current 1,000-flight run took 3463.63 ms. The workloads differ in length/history; these are observed local measurements, not a controlled universal speedup claim. Cached answer identity sets and precomputed previous-overlap costs were justified by the initial cost.

## Actual performance measurements

Conditions: Apple M1, eight logical CPUs, macOS ARM64, Node v26.8.2; warm local Node operations, installed dependencies, no throttled network. Domain measurement and browser verification may contend for CPU. Browser measurements are localhost production export with four parallel Playwright workers, not real Android/Safari or a representative mobile network.

| Measurement | Observed |
| --- | ---: |
| Generated JSON size | 1,542,052 bytes |
| gzip / Brotli content size | 104,621 / 69,358 bytes |
| Retained content-1 JSON / gzip | 25,033 / 3,308 bytes |
| Typed registry construction | 57.19 ms (excludes transfer/JS parse) |
| JSON parsing p50 / p95 | 13.723 / 168.914 ms, 100 iterations |
| Answer validation p50 / p95 | 0.0198 / 0.3207 ms, 5,000 iterations |
| Sampling p50 / p95 | 7.493 / 60.559 ms, 200 iterations |
| Fifty-mission saved snapshot | 114,920 bytes; 90 discoveries |
| Production build | 8.23 seconds; exit 0; warm Next.js cache |

Full raw data and browser navigation/registry readiness timings are under docs/measurements. Content remains eagerly loaded: compressed size and measured indexing/validation/sampling did not justify introducing category partitioning or asynchronous registry migration in this milestone. Build-time templates run offline; no on-device factual generation or live API is required. No Lighthouse, LCP, CLS, cold-device or cloud-CI timing is asserted.

## Verification and rendered evidence

Baseline: 21 TypeScript tests, five Python tests and 21 Chromium cases passed before changes. Final local checks: **69 TypeScript tests, 23 Python tests, 33 production Chromium cases**, plus ESLint, strict types, offline data validation, Python format, deterministic content/review drift and production export. Existing meaningful coverage remains; original historical maximum and aliases are explicitly retained.

Constructed validator corpus: 32 hand-selected adversarial cases; **0 false acceptances, 0 false rejections, 0 ambiguity mismatches**. Generated canonical/alias checks: 10,348 expected accepts, 26 expected ambiguities, 0 mismatches. These are corpus outcomes, not real-world sensitivity/specificity or factual accuracy estimates.

The browser suite verifies migration/resume of a real-shaped content-1 IndexedDB save, original history/scoring, current gameplay/replay/pass/timeout/recovery/export/reset, loaded-offline play, clarification, sharing, Codex and licensed data downloads. A representative test caught an unwired explanation helper; the UI wiring was corrected and the full suite rerun. Axe passed on exercised states; no full accessibility certification is claimed.

Actual desktop 1280×720, Pixel 7 emulation 412×839 and 320×720 screenshots were captured. Inspected desktop chemistry gameplay/reveal, mobile mathematics gameplay/reveal and reports for readable hierarchy, overflow, focus and spacing. Implementation-only compiler coverage details stay in inspector/review material rather than clutter the player's reveal. Representative artifacts:

- [Desktop chemistry](screenshots/v02-desktop-chromium-chemistry.png)
- [Desktop chemistry reveal](screenshots/v02-desktop-chromium-chemistry-reveal.png)
- [320px mathematics](screenshots/v02-small-mobile-mathematics.png)
- [320px mathematics reveal](screenshots/v02-small-mobile-mathematics-reveal.png)
- [Mobile report](screenshots/v02-mobile-chromium-report.png)

## Review package, architecture and remaining work

The [deterministic human review sample](review/ignition-sample.md) has one complete-set sample for all 26 active new families plus all ten original families (36 samples). Each includes prompt, full answers, source, heuristic difficulty, rarity ranking, assumptions and known ambiguities, all labelled pending independent human acceptance. It is a practical review package, not a fabricated sign-off.

Architecture decisions: retain the approved modular monolith/native CSS/SVG; use licensed locked JSON snapshots, standard-library Python adapters/compiler, canonical IDs, normalized runtime references, retained bundles, explicit schema migration, known-identity indexes and deterministic staged composition. No graph database, microservices, cloud account, multiplayer, paid API or live model is added. [ADR 0003](decisions/0003-ignition-knowledge.md) and [architecture](architecture/overview.md) explain boundaries.

Main remaining work: independent human factual/editorial acceptance; greater biology/astronomy/computing/literature/history depth; more justified context-specific priors; review of small-set and lexical-question fairness; real Safari/assistive-technology and throttled performance audits; full Daily/Wormhole modes, offline startup/PWA, import and controlled update management. The current bank is finite and does not demonstrate hundreds of hours of unique content. See [limitations](limitations.md) and [roadmap](product/roadmap.md).

Source licensing/attribution is part of the static export. Local scores remain inspectable/editable and unverified. No credentials, remote personal-data storage, tracking or paid infrastructure are introduced. This branch is prepared for CTO review and has not been publicly pushed/deployed.

## Commands actually executed / reproduce

```sh
npm run check
.venv/bin/python -m pytest tools -q
.venv/bin/black --check tools/knowledge
npm run data:build
npm run build
npm run test:e2e
npm run knowledge -- reproduce chem.group --parameters '{"group":18}'
npm run simulate -- 1000
TSX_TSCONFIG_PATH=apps/web/tsconfig.json node --import tsx tools/knowledge/measure.ts
```

Source acquisition used fixed HTTPS URLs only after reviewing their actual licenses, with SHA-256 and notice copies retained; subsequent builds are offline. npm install added the pinned TypeScript CLI runner and reported zero vulnerabilities. Python Black 25.1.0 formats only developer tooling. See the operating guide for all entity/question/source/rejection commands.

Run the game from a clean checkout:

```sh
npm ci
npm run dev
# http://localhost:3000 (or npm run dev -- --port 3100)
```

Or the production export:

```sh
npm run build
npm run preview
# http://127.0.0.1:4177
```
