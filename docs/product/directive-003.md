# QUASARITY — Executive Engineering Directive 003
## V0.2.1 SUPERNOVA — Identity, Intelligence and Gameplay Excellence

### Executive assessment

The V0.2 engineering foundation is provisionally accepted.

The procedural knowledge compiler, canonical knowledge model, reproducible source ingestion, historical compatibility, deterministic validation, security architecture and automated testing are approved.

However, the product has two fundamental weaknesses:

- 372 of 380 questions belong to geography, mathematics and chemistry.
- 316 of 380 questions have no differentiated rarity scoring.

These are product-level blockers.

We are not building a conventional trivia application disguised as a rare-answer game.

Our next milestone must resolve these weaknesses before expanding cosmetic progression systems.

Read AGENTS.md, all preceding directives, architecture decisions, the V0.2 delivery record, rarity evaluation and limitations register.

Preserve the existing implementation. Do not rebuild the repository.

## 1. Product rebranding

Rename the product from OUTLIER to QUASARITY.

QUASARITY combines quasar and rarity, representing the extraordinary energy of uncommon knowledge.

Primary tagline:

**Extraordinary answers. Extraordinary distances.**

Secondary product description:

**The knowledge exploration game.**

Retain the original premium space-exploration identity, existing color system, gameplay architecture and established design language.

Create an original, recognizable quasar-inspired visual mark featuring an accretion disk and opposing relativistic jets.

The logo must remain recognizable at favicon sizes and work in monochrome.

Do not use copyrighted third-party assets or generic stock logos.

Update:

- Player-facing product references.
- Application metadata.
- Titles and descriptions.
- Launch Control.
- Shareable results.
- Favicon and application icons.
- Package metadata where appropriate.
- README and active product documentation.
- Accessibility labels.
- Test expectations.
- Future PWA branding configuration where applicable.

Audit all remaining OUTLIER references.

Preserve historical delivery records and architecture decisions where the previous name is relevant.

Do not blindly perform global string replacement.

### Backward compatibility

The rebrand must not destroy existing player data.

Preserve or explicitly migrate IndexedDB database names, storage keys, persisted mission identifiers, content versions, package contracts and existing save formats.

Add automated migration and regression tests.

Do not rename or publish external repositories without CTO authorization.

Document the rebrand in an architecture or product decision record.

The name is a working product identity pending final trademark and domain clearance.

## 2. Rarity scoring: our highest priority

Audit all 380 existing questions.

Classify each question according to:

- Whether meaningful rarity differentiation is possible.
- Availability of defensible answer prominence data.
- Answer-set size.
- Expected strategic depth.
- Quality of existing rarity priors.
- Potential scoring distortions.

The current 316 unranked questions must not dominate the flagship rare-answer gameplay.

Separate questions suitable for rarity competition from questions suitable only for conventional knowledge practice.

Introduce an explicit rarity eligibility contract.

A question must not enter the standard rare-answer expedition pool merely because its factual answer set is valid.

Retain unranked questions for Observatory or an explicitly identified practice experience, provided the mode is implemented and tested.

Do not silently award identical scores for most correct answers in flagship gameplay.

## 3. Develop a defensible rarity estimation framework

Evaluate multiple potential prominence signals:

- Appropriately licensed Wikipedia pageview data.
- Entity-level recognition.
- Curated question-specific salience.
- Contextual relevance.
- Historical or cultural prominence.
- Category-specific editorial rankings.
- Available search-interest data where legally usable.

Raw global entity popularity must not be treated as actual question-specific response probability.

For example, a famous person may be an uncommon answer to a narrowly framed question.

Separate estimated familiarity from estimated response salience.

Create a reproducible scoring calibration pipeline with explicit provenance for each signal.

Handle:

- Missing data.
- Sparse samples.
- Ties.
- Outliers.
- Small answer sets.
- Large answer sets.
- Regional popularity biases.
- Time-dependent prominence.
- Contextually obvious answers.

Do not invent player counts, response percentages or empirical popularity measurements.

Where insufficient evidence exists, classify the question as unranked.

Maintain historical scoring compatibility.

Document and compare candidate scoring models using representative questions.

Implement a new model only where justified by evidence and gameplay evaluation.

## 4. Numerical and lexical question review

A factually valid question is not necessarily an enjoyable rare-answer question.

Evaluate questions involving:

- Number divisibility.
- Prime factors.
- Integer sequences.
- Letter counts.
- Country-name prefixes.
- Chemical symbol patterns.
- Other mechanically generated predicates.

Do not assume mathematically larger numbers are automatically rarer answers.

Do not manufacture rarity by assigning arbitrary scores to equally plausible integers.

Evaluate whether these questions encourage genuine recall, reasoning and strategic answer selection.

Retain them only in modes where they improve the experience.

Introduce safeguards against procedural content overwhelming naturally phrased general-knowledge questions.

## 5. Knowledge diversity expansion

Expand underrepresented knowledge domains using reliable and legally usable datasets.

Prioritize:

- Astronomy.
- World history.
- Computing and technology.
- Biology and nature.
- Literature.
- Cinema.
- Football.
- Cricket.
- Mythology.
- Music.
- General science.
- Arts and culture.

Do not expand all domains simultaneously if doing so compromises source integrity.

Reuse existing dataset adapter, canonical entity, compilation and validation contracts.

Every new source requires actual license verification, reproducible versioning, checksum tracking and provenance.

Prefer substantive factual prompts over mechanically generated lexical variants.

Examples of desirable question families:

- Name a natural satellite of Saturn.
- Name a space mission that landed on Mars.
- Name a country that has won the men's FIFA World Cup.
- Name an element named after a scientist.
- Name a Shakespeare play.
- Name a programming language created before 1990.
- Name a Nobel Prize-winning physicist born in Asia.
- Name a venue that hosted a men's Cricket World Cup final.

These are illustrative directions, not preverified question sets.

Verify exact wording, temporal framing, factual completeness and answer eligibility before inclusion.

## 6. Content targets

Target:

- At least 1,000 genuinely distinct playable questions.
- At least 12 substantive knowledge categories.
- At least 40 reusable template families.
- At least 500 rarity-eligible questions.
- At least 30 rarity-eligible questions in each of eight categories.
- No category exceeding 25% of the flagship question pool.

These are engineering targets, not permission to manufacture filler.

If the targets cannot be responsibly achieved, report the verified result and explain the shortfall.

Measure flagship rarity-eligible inventory separately from total inventory.

## 7. Expedition composition V3

Audit the current simulation results.

The previous sampler technically achieved seven-category diversity in most expeditions, but frequently relaxed recency constraints because six categories contained almost no questions.

Avoid superficial diversity metrics.

Expedition quality must account for:

- Meaningful subject variety.
- Recent question repetition.
- Semantic and answer-set similarity.
- Template diversity.
- Question difficulty.
- Rarity scoring eligibility.
- Answer-set quality.
- Player question exposure.

The flagship seven-round expedition should contain seven meaningfully differentiated rare-answer questions whenever the available pool permits.

Favor varied questions that feel naturally curated rather than mechanically generated.

Add deterministic simulations covering at least 1,000 sequential expeditions.

Report actual observed question coverage, repetition windows, category concentration, template concentration, fallback frequency and rarity coverage.

## 8. Game design experimentation

Introduce an internal gameplay evaluation framework.

Measure or characterize:

- Strategic answer diversity.
- Availability of safe, obvious answers.
- Availability of genuinely obscure answers.
- Rarity score distributions.
- Expected score ceilings.
- Question difficulty.
- Answer-set breadth.

Do not pretend simulated player behavior represents real human behavior.

Use explicitly labelled synthetic scenarios to identify scoring edge cases.

Prepare a structured human playtesting protocol for the CTO and volunteer testers.

Collect feedback on:

- Enjoyment.
- Answer fairness.
- Question variety.
- Perceived rarity fairness.
- Replay motivation.
- Frustration.
- Gameplay pacing.

No mandatory tracking or automatic transmission of personal data.

## 9. Player-facing clarity

Improve answer reveals to explain why a correct answer qualified and how its estimated rarity was determined.

Make the distinction between estimated rarity and actual community response statistics unmistakable.

Retain concise, immersive feedback.

Do not turn the game screen into a statistical dashboard.

Do not reveal valid answers before submission.

Do not distract from the central question with unnecessary UI elements.

## 10. Visual refinement

Apply the QUASARITY identity throughout the existing interface.

Review typography, spacing, visual hierarchy, responsive behavior and game-screen composition.

The product must feel like an authored space exploration game.

Avoid generic AI-generated SaaS aesthetics, excessive rounded cards, gratuitous glowing borders and decorative clutter.

Preserve performance and accessibility.

Capture actual desktop and mobile screenshots of the rebranded product.

Do not conduct a full interface rewrite during this milestone.

## 11. Testing and regression protection

Preserve the existing 125 meaningful automated test cases.

Expand coverage for:

- Rebrand migration.
- Historical save compatibility.
- Rarity eligibility.
- Missing prominence signals.
- Scoring monotonicity.
- Canonical alias equivalence.
- Question-specific scoring context.
- Dataset provenance.
- Category balance.
- Expedition composition.
- Rarity-eligible question sampling.
- Content version migration.
- Production browser gameplay.

Run the complete existing verification pipeline.

Do not weaken factual validation or reduce meaningful test coverage to achieve numerical targets.

## 12. Scope boundaries

Do not implement multiplayer, global leaderboards, cloud accounts, subscriptions, paid APIs or mandatory external AI.

Do not introduce a database server or backend unless explicitly authorized.

Do not publicly deploy the application.

Do not prioritize decorative progression systems over meaningful rare-answer gameplay.

Do not fabricate data to make the game appear more complete.

## 13. Delivery report

Report:

- Rebrand changes and migration strategy.
- Total playable question inventory.
- Rarity-eligible question inventory.
- Unranked question inventory.
- Category and template distributions.
- Source provenance and licensing.
- Rarity model evaluation.
- Question rejection statistics.
- Expedition simulation results.
- Historical compatibility results.
- Tests and builds actually executed.
- Performance measurements.
- Actual rendered screenshots.
- Independent human review requirements.
- Known defects and remaining limitations.

Clearly distinguish factual correctness, automated validation, editorial estimation and empirical player data.

Update the product specification, roadmap, engineering documentation and limitations register.

Complete functioning software, not merely plans or architecture diagrams.

### Final instruction

The defining feature of QUASARITY is not its space theme.

It is the rewarding experience of remembering something extraordinary that everyone else overlooked.

The universe is our presentation.

Knowledge is our content.

Rarity is our game mechanic.

Get all three right.

Build accordingly.