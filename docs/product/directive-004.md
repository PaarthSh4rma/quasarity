# QUASARITY — Executive Engineering Directive 004
## V0.2.2 STELLAR NURSERY

### Executive decision

The SUPERNOVA engineering implementation is provisionally accepted.

The QUASARITY identity, Observatory separation, historical compatibility, factual validation and transparent editorial rarity framework are approved.

Product acceptance remains withheld.

The flagship game currently contains only 28 questions, equivalent to four seven-round expeditions without question repetition.

This is unacceptable for a product whose primary promise is unlimited reverse-trivia gameplay.

The next milestone is exclusively focused on scalable content production, rarity calibration and gameplay quality.

Do not rebuild existing infrastructure.

Do not undertake unrelated architectural refactoring.

Do not expand the progression system yet.

Read AGENTS.md, preceding directives, the SUPERNOVA delivery report, source manifests, scoring documentation and limitations register.

## 1. Primary deliverable

Deliver a substantially expanded, diverse, genuinely enjoyable flagship question bank.

The existing compiler, dataset adapters, canonical entity system, validator, sampler and content versioning infrastructure must be reused.

We are no longer commissioning a general-purpose knowledge platform.

We are commissioning playable game content supported by that platform.

## 2. Build a scalable familiarity acquisition pipeline

Implement a developer-side pipeline for collecting reproducible entity familiarity signals.

Investigate and use, where permitted:

- Wikimedia Analytics API per-article pageviews.
- Wikidata canonical entity identifiers.
- Wikipedia sitelink mappings.
- Existing curated prominence records.
- Appropriate domain-specific popularity indicators.

Reference documentation:

https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/

https://www.wikidata.org/wiki/Wikidata:Data_access

Verify current access policies, licensing, usage limits and redistribution requirements before acquisition.

For Wikipedia attention signals:

- Use a fixed, documented historical measurement window.
- Prefer a sufficiently long period, such as 12 complete months, to reduce temporary event-driven spikes.
- Resolve article titles and entity identities carefully.
- Exclude disambiguation pages and incorrect entity mappings.
- Distinguish missing observations from observed zero traffic.
- Respect API usage limits.
- Use an identifiable user agent where required.
- Cache successful responses.
- Implement bounded retries and backoff.
- Make acquisition resumable.
- Preserve source timestamps, requests and checksums.
- Keep network acquisition separate from offline content compilation.

Do not acquire an entire global knowledge graph when a bounded dataset suffices.

No network requests may be necessary during player gameplay.

## 3. Familiarity is not answer probability

Wikipedia attention measures public interest, not the probability that a QUASARITY player will produce a particular answer.

Introduce an explicitly documented distinction between:

- Entity familiarity.
- Question-specific answer salience.
- Estimated rarity.
- Observed player response frequency.

Evaluate a model combining:

- Entity-level familiarity signals.
- Within-question relative familiarity.
- Question-template-specific contextual adjustments.
- Editorial overrides with documented reasons.
- Missing-data and uncertainty handling.

Use a conservative rank-based or normalized scoring transform if justified by evaluation.

Compare the proposed model against the existing editorial model on the 28 flagship questions.

Do not automatically assume that the entity with the fewest pageviews deserves 100 points.

Account for regional biases, article coverage differences, recent events, highly famous entities and misleading contextual rankings.

Scores displayed to players must remain labelled as estimates.

Do not display estimated player percentages.

Do not fabricate observations when API acquisition fails.

## 4. Recover useful existing content

Audit the 375 Observatory-only questions again under the new familiarity framework.

Particularly examine the 212 geography and 60 chemistry questions.

Some existing questions may become excellent flagship candidates once credible familiarity information is available.

Examples include:

- Countries within a geographical region.
- Landlocked countries.
- Countries sharing a particular border.
- Elements within a recognised chemical category.

Do not automatically promote every question with available popularity data.

Reject repetitive, mechanical or low-strategy prompts.

A lexical constraint is not inherently bad. A repetitive bank dominated by lexical constraints is bad.

Retain numerical questions in Observatory unless a meaningful rare-answer strategy can be justified.

Preserve all existing content versions and saved history.

## 5. Create substantive knowledge packs

Develop focused, reusable content packs rather than isolated question objects.

Prioritize:

### Pack A — Planet Earth

Countries, capitals, islands, mountains, rivers, geographical regions and other well-defined geographical features.

### Pack B — The Cosmos

Natural satellites, constellations, spacecraft, exploration missions, astronomical objects and discoveries.

### Pack C — Civilisation

Historical events, empires, organisations, rulers, inventions and cultural history.

### Pack D — The Beautiful Game

Football nations, clubs, international competitions, historical winners, venues and other objectively verifiable football knowledge.

### Pack E — The Gentleman's Game

Cricket teams, players, captains, grounds, tournament histories and historical records.

### Pack F — Science and Technology

Chemical elements, computing history, programming languages, scientific discoveries and recognised awards.

### Pack G — Arts and Stories

Literature, cinema, mythology, music and cultural works.

### Pack H — The Living World

Biology, animal classifications, natural history and other well-defined biological knowledge.

Choose bounded, authoritative, legally usable datasets.

Use Wikidata and other structured sources where they provide sufficient factual coverage.

A Wikidata query returning records does not establish that the result is exhaustive.

Corroborate completeness with authoritative lists or appropriately bounded question wording.

Record meaningful temporal cutoffs for dynamic facts.

Do not introduce narrow source-defined questions that players cannot reasonably interpret without knowing the source.

## 6. Question quality requirements

Every flagship question should ideally offer:

- An accessible interpretation.
- At least one recognisable answer for a reasonably knowledgeable player.
- Several plausible alternative answers.
- A meaningful difference between common and obscure answers.
- A rewarding opportunity for deeper knowledge.
- A factual answer set with clear scope.
- Reliable recognition of legitimate aliases.

Prefer answer sets containing at least six distinct entities. Smaller sets may qualify when specifically justified by strategic value.

Do not inflate content counts using superficial variations.

Prefer natural factual prompts over repetitive letter-count, prefix and divisibility exercises.

Audit the fairness of small answer sets receiving maximum scores.

Maintain current score compatibility for archived content while allowing a justified new scoring version for future content.

## 7. Deliver incrementally

### Batch 1 — Recover existing datasets

Implement familiarity acquisition and recover suitable existing geography and chemistry questions.

Produce a pilot content pack and comparative rarity evaluation.

Review the resulting gameplay before continuing.

### Batch 2 — Expand structured knowledge

Introduce additional reliable datasets and compile substantive questions across astronomy, history, science, literature and technology.

### Batch 3 — Popular culture and sport

Expand football, cricket, cinema, mythology and other appropriate categories.

### Batch 4 — Quality and integration

Run full factual checks, question similarity checks, rarity evaluation, sampling simulations, compatibility tests and production browser verification.

Each batch must produce real playable content.

Do not spend the entire milestone implementing infrastructure without delivering questions.

## 8. Content acceptance targets

Minimum milestone target:

- 250 flagship-eligible questions.
- At least eight substantive flagship categories.
- At least six categories containing 20 flagship questions each.
- No category exceeding 25% of flagship inventory.
- No unranked questions in standard flagship gameplay.

Stretch target:

- 500 flagship-eligible questions.
- At least 1,000 total playable questions.
- At least eight categories containing 30 flagship questions each.

These targets are not permission to fabricate, misclassify or pad content.

If acquisition limitations prevent responsible completion, report the exact blocking source, attempted acquisition, available fallback and verified delivered inventory.

Do not quietly replace the required content work with additional infrastructure.

Report separately:

- Automatically validated questions.
- Editorially estimated questions.
- Independently human-reviewed questions.
- Questions calibrated using actual player responses.

## 9. Gameplay simulation

Evaluate at least 1,000 consecutive standard expeditions using the actual runtime sampler.

Report:

- Unique questions encountered.
- Distinct categories per expedition.
- Question repetition within 7, 14, 28, 56 and 140 preceding rounds.
- Template concentration.
- Answer-set similarity.
- Difficulty distribution.
- Rarity eligibility.
- Constraint relaxation frequency.
- Exposure distribution.

The preceding-28 repetition problem should materially improve over the current 28-question pool.

Do not treat simulated answer choices as human behaviour.

Test synthetic strategies, including always selecting the obvious answer, always selecting a maximum-score answer and selecting random valid answers.

Use these only to identify scoring pathologies and mechanical advantages.

## 10. Human playtesting build

Make the existing volunteer playtest protocol practical to execute.

Add an optional local-only playtest mode or developer configuration that allows testers to record:

- Rejected answers they believe are valid.
- Ambiguous or misleading question wording.
- Perceived unfair rarity rankings.
- Repetitive questions.
- Enjoyment and difficulty ratings.

Allow explicit export of these observations as structured JSON.

Do not automatically transmit gameplay information.

Provide a developer-side importer or review command for aggregating voluntarily supplied playtest files.

Keep this functionality lightweight. Do not build a public administration dashboard, analytics backend or account system.

Prepare a review package for every new template family and a stratified sample of generated questions.

Where appropriate, collect unprompted first-answer responses in a separate calibration session before revealing any rankings.

Distinguish such calibration responses from normal strategic rare-answer submissions.

Do not claim empirical calibration until genuine human responses have been collected and analysed.

## 11. Player experience

Preserve the existing QUASARITY visual identity and gameplay flow.

Improve answer explanations where new sources support them.

Ensure that content acquisition and scoring complexity remain invisible during ordinary gameplay.

Do not expose debugging terminology, database internals or raw popularity metrics in the main game interface.

Keep rarity explanations honest, brief and understandable.

The game must remain fast, responsive and fully playable without a cloud backend.

## 12. Compatibility and quality assurance

Preserve all 135 existing meaningful automated cases.

Add appropriate tests for:

- Familiarity acquisition caching.
- Entity-to-article identity resolution.
- Missing and inconsistent signals.
- Rarity eligibility.
- Ranking stability.
- Context-specific overrides.
- Dataset provenance.
- Question completeness.
- Content pack compilation.
- Expanded sampling.
- Historical score compatibility.
- Existing storage migration.
- Production gameplay.

Retain all existing security protections, source attribution and deterministic build checks.

Measure actual bundle sizes and runtime performance after expansion.

Do not partition content or introduce asynchronous loading without a demonstrated performance requirement.

## 13. Scope restrictions

Do not implement:

- Multiplayer.
- Cloud authentication.
- Global leaderboards.
- Monetization.
- Mandatory AI services.
- Paid APIs.
- Major UI redesigns.
- New progression mechanics.
- Unnecessary abstractions.

Do not publicly publish the current milestone without CTO authorization.

Do not alter GitHub repository visibility or rename external resources without explicit authorization.

## 14. Delivery requirements

Provide:

- Exact flagship and Observatory inventory.
- New questions delivered per batch.
- Category and template distributions.
- Familiarity acquisition results and source coverage.
- Rarity model evaluation and known biases.
- Factual validation status.
- Rejected candidate counts and reasons.
- Expedition simulation results.
- Human review package.
- Playtest export instructions.
- Test and production build results.
- Runtime measurements.
- Actual rendered gameplay screenshots.
- Known defects and remaining limitations.

Update the delivery record and limitations register.

Do not claim human review or empirical rarity calibration that has not occurred.

### Final instruction

Previous milestones proved that we can engineer a reliable game.

This milestone must prove that we can fill it with enough compelling content to make people want to play repeatedly.

Do not optimise for impressive technical documentation.

Optimise for actual playable questions, factual integrity, strategic depth and enjoyment.

The engine is built.

Give it fuel.

Build accordingly.