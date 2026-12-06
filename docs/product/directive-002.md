# OUTLIER — Executive Engineering Directive 002
## V0.2 IGNITION — The Knowledge Engine

### Executive decision

Milestones 0 and 1 are provisionally accepted based on the delivery record.

The architecture, modular domain packages, deterministic gameplay, local-first persistence, native CSS/SVG design approach, security foundation and testing discipline are approved.

The product is not yet release-ready.

Our principal weakness is content depth: ten questions cannot sustain meaningful unlimited gameplay.

Your next assignment is to establish OUTLIER's knowledge engine as a durable competitive advantage.

Read AGENTS.md, the founding specification, architecture decisions, delivery record, limitations register and existing implementation before making changes.

Preserve working functionality and existing architectural decisions unless compelling evidence justifies a documented revision.

Do not rebuild the application from scratch.

### 1. Primary objective

Build a reproducible, extensible, source-grounded knowledge ingestion and procedural question compilation system.

The existing ten reviewed questions should become regression fixtures and remain playable unless an actual factual defect is discovered.

Do not solve the content problem by manually hardcoding hundreds of loosely verified question objects.

We require an actual knowledge platform that makes future content expansion progressively easier.

### 2. Inventory and baseline

Before implementation:

- Inspect every existing domain package and its public contracts.
- Inspect the curated and generated content schemas.
- Review the current scoring mathematics.
- Review all ten existing question sets for factual completeness and ambiguity.
- Inspect persistence compatibility with future content versions.
- Run the existing quality checks and establish a baseline.
- Identify architectural limitations that could obstruct procedural generation.

Document findings.

Do not fabricate baseline measurements.

### 3. Canonical knowledge model

Extend the existing knowledge schema only where necessary.

Support:

- Stable canonical entity IDs.
- Entity types and categories.
- Canonical display names.
- Context-sensitive aliases.
- Alternative spellings.
- Relevant attributes and relationships.
- Source identifiers.
- Dataset snapshot versions.
- Temporal validity where required.
- Licensing and attribution metadata.
- Verified factual descriptions where available.

Canonical IDs must remain stable across compatible dataset updates.

Aliases must not create unintentional collisions.

Do not silently merge unrelated entities that share names.

Do not introduce a graph database unless an actual requirement justifies it.

Structured versioned JSON and appropriate indexes are sufficient for this milestone.

### 4. Dataset ingestion architecture

Implement a reusable dataset adapter interface.

An adapter should expose an explicit workflow for:

1. Acquiring or loading a permitted source snapshot.
2. Validating source structure.
3. Normalizing raw records.
4. Creating canonical entities.
5. Resolving aliases and relationships.
6. Detecting incomplete or contradictory records.
7. Producing deterministic normalized output.
8. Recording provenance and licensing.

Separate network-dependent acquisition from deterministic offline compilation.

Normal development, tests and production builds must not depend on live third-party network requests.

Downloaded snapshots must be reproducible or identifiable by version and checksum.

Do not bundle or redistribute datasets without appropriate licensing.

Evaluate candidate sources such as Wikidata, official scientific datasets, NASA resources, authoritative chemistry references, open geographical datasets and other appropriately licensed structured sources.

Verify actual licensing and source terms before acquisition or redistribution. Do not assume publicly accessible means freely redistributable.

Where network access is restricted, report the limitation and use genuinely verified permitted local datasets rather than fabricating source snapshots.

### 5. Initial knowledge domains

Prioritize domains with strong structured data and objectively verifiable answer predicates.

Suggested initial domains:

- Geography.
- Astronomy.
- Chemistry.
- Mathematics.
- Biology.
- Computing.
- Literature.
- History.

Additional domains are encouraged only if their source quality, licensing and implementation costs are acceptable.

Do not introduce subjective questions requiring unreliable automated factual judgments.

Questions about rapidly changing facts require explicit temporal framing or must be deferred.

### 6. Procedural question compiler

Build reusable question templates.

Each template must define:

- Stable template identifier and version.
- Domain.
- Natural-language prompt construction.
- Parameter schema.
- Eligibility conditions.
- Entity selection predicate.
- Complete valid answer set construction.
- Minimum and maximum meaningful answer-set constraints.
- Difficulty metadata.
- Rarity prior strategy.
- Source provenance.
- Validation rules.

Example:

A geography template could generate questions asking for countries belonging to a continent whose names begin with a specified letter.

The answer bank must be derived from the corresponding structured predicate, not invented by a language model.

Support composable predicates where useful:

- Category membership.
- Attribute equality.
- Numeric ranges.
- Relationships.
- Prefixes and suffixes.
- Exclusions.
- Set intersection.
- Temporal constraints.

Generate stable question identifiers from normalized semantic parameters and ruleset versions.

Equivalent prompts and equivalent answer sets must be detected where appropriate.

Do not create hundreds of superficial paraphrases of the same question.

### 7. Question quality gates

Every generated question must pass automated structural and semantic checks before inclusion in a playable bundle.

Validate:

- Complete answer coverage relative to the source snapshot.
- Clear and specific question wording.
- Correct predicate execution.
- Appropriate answer-set size.
- Distinct canonical answers.
- Alias collision handling.
- Source provenance.
- Temporal consistency.
- Difficulty metadata.
- Rarity metadata.
- Duplicate and near-duplicate detection.
- Reasonable category and template diversity.
- Appropriate factual framing.

Distinguish real-world factual completeness from completeness relative to a particular dataset.

Do not claim that a source dataset is exhaustive unless that claim is supported.

Use conservative template eligibility constraints when dataset coverage is uncertain.

Create machine-readable rejection reports with specific reasons.

The compiler must fail closed when required factual attributes or provenance are missing.

### 8. Content targets

Minimum target:

- 300 genuinely distinct playable questions.
- At least eight knowledge categories.
- At least 24 substantive reusable question templates.
- Sufficient answer diversity to reward rare-answer strategies.
- Deterministic, reproducible content generation.

Stretch target:

- 1,000 or more genuinely distinct playable questions.
- Additional validated knowledge domains.
- Broader answer diversity.

The stretch target must never override factual integrity.

Do not inflate question counts using cosmetic wording differences, trivially changed parameters or nearly identical answer sets.

Document category counts, template counts, answer-set distributions, rejection rates, source versions and known coverage gaps.

If the minimum target cannot be reached responsibly, deliver the largest verified subset and explain the shortfall.

### 9. Question difficulty

Introduce an explicit question difficulty model separate from answer rarity.

Initial difficulty may use defensible editorial rules informed by:

- Familiarity of the subject.
- Complexity of the question predicate.
- Breadth of general knowledge required.
- Accessibility of obvious answers.
- Expected reasoning requirements.

Label the model as heuristic until real player performance data exists.

Support difficulty levels suitable for general, intermediate and expert players.

Do not claim empirical calibration.

### 10. Rarity scoring V2 evaluation

Audit the existing rarity engine before changing it.

The most valuable answer should be obscure, factually valid and deserving of its score.

Investigate:

- Question-specific answer prominence.
- Curated rarity priors.
- Legally usable popularity measurements.
- Contextual answer salience.
- Normalized surprisal.
- Rank-based normalization.
- Small answer-set behavior.
- Large answer-set behavior.
- Tied prominence values.
- Missing popularity information.

Global entity popularity is not equivalent to question-specific answer probability.

For example, a famous footballer may still be an unexpected valid answer to a particular narrowly framed question.

Do not present popularity estimates as actual player frequencies.

Do not automatically reward entities simply because their prominence metadata is missing.

Implement a revised model only if it demonstrably improves upon the existing version.

Maintain deterministic scoring, canonical alias equivalence, monotonic rarity behavior and historical score reproducibility.

Produce a scoring evaluation report containing representative questions, ranked answers, edge cases and identified limitations.

Include property-based or equivalent invariant tests.

### 11. Answer validator improvements

Expand the regression and adversarial test corpus using newly introduced entities.

Test:

- Short names.
- Common misspellings.
- Diacritics.
- Alternate transliterations.
- Historical aliases.
- Ambiguous abbreviations.
- Shared names.
- Similar but distinct entities.
- Invalid near-matches.
- Context-dependent valid answers.
- Numeric answers and their formatting.

Ensure that an invalid entity is not incorrectly converted into a valid one simply because the valid answer appears in the current answer set.

Fuzzy matching must be conservative and explainable.

Audit the ambiguous-answer interaction, including whether a player may resolve an ambiguity while time remains.

Define timer and submission semantics explicitly. Do not create an ambiguity-resolution exploit.

Report false acceptance and false rejection results against the constructed test corpus without claiming that the corpus represents real-world accuracy.

### 12. Expedition composition

Improve Free Exploration sampling.

Each standard expedition should have seven questions with meaningful diversity.

Implement configurable constraints for:

- Category balance.
- Difficulty balance.
- Template repetition.
- Recent question exposure.
- Recent answer-set overlap.
- Previously seen questions.
- Seeded deterministic reproduction.

Avoid repeatedly exposing questions that differ only in a small template parameter.

When constraints cannot be satisfied, relax them in a documented deterministic order rather than hanging or failing unpredictably.

Distinguish question exhaustion from gameplay limits.

Players must always be able to continue playing.

Implement a simulation tool capable of generating large numbers of expeditions and reporting repetition rates, category distribution, difficulty distribution and template concentration.

### 13. Content versioning and compatibility

Create versioned playable content bundles.

Every bundle must identify:

- Content version.
- Schema version.
- Scoring version.
- Dataset snapshot versions.
- Template versions.
- Build manifest.
- Content checksum.

Persisted mission history must remain interpretable after content updates.

An interrupted expedition must not silently resume with different questions or altered scoring.

Define an explicit migration and compatibility strategy.

Prepare the contracts needed by future Daily Expedition and Wormhole modes, without rushing their full implementation.

### 14. Player-facing improvements

Integrate the expanded knowledge system into the existing game.

The player should experience:

- Meaningfully greater question variety.
- Better category diversity.
- Reliable answer recognition.
- Clearer answer-reveal explanations.
- Useful alternative valid answers.
- Verified discovery facts where supported.
- Transparent estimated rarity.

Do not redesign the entire interface during this milestone.

Do not add generic dashboard widgets or decorative features that distract from gameplay.

Preserve the existing original space-exploration identity.

Only expose new functionality that works end-to-end.

### 15. Internal knowledge inspector

Create a developer-facing inspection tool, preferably CLI-based, rather than exposing unfinished administration interfaces to players.

It should support:

- Inspecting an entity and its aliases.
- Listing questions by category or template.
- Inspecting a generated answer set.
- Showing why an answer is valid.
- Inspecting source provenance.
- Examining rarity scores.
- Reporting duplicates.
- Displaying rejected questions.
- Summarizing dataset and question quality.

Include documented commands for reproducing a specific question from its template parameters.

The inspector must make content review practical for the CTO and product team.

### 16. Performance

Expanded knowledge must not substantially degrade the game experience.

Measure:

- Generated bundle size.
- Compressed bundle size where applicable.
- Content loading time.
- Answer validation latency.
- Question generation and sampling latency.
- Persistence size.
- Build duration.

Investigate lazy loading, indexing and category-based content partitioning if measurements justify them.

Do not add optimization complexity without evidence.

Run the existing production export and browser tests after content expansion.

Record actual measurements and testing conditions.

### 17. Testing

Preserve all existing meaningful tests.

Add tests for:

- Dataset adapters.
- Malformed source records.
- Canonical ID stability.
- Alias collisions.
- Deterministic builds.
- Template execution.
- Predicate correctness.
- Answer-set coverage relative to source snapshots.
- Rejection rules.
- Duplicate detection.
- Rarity invariants.
- Difficulty metadata.
- Question sampling.
- Session compatibility.
- Content version migration.
- Expanded end-to-end gameplay.

Include deliberately invalid fixtures that must be rejected.

Run the full TypeScript, Python, data validation, lint, build and browser verification pipeline.

Update CI where necessary.

### 18. Human review package

Produce a deterministic, stratified content review sample covering every new category and template family.

For each sampled question include:

- Prompt.
- Complete valid answer set.
- Source references.
- Difficulty.
- Rarity ranking.
- Known ambiguities.
- Relevant factual assumptions.

Save the review package in a readable format.

Automated validation is not equivalent to independent factual review.

Clearly label content awaiting human acceptance.

### 19. Scope boundaries

Do not implement:

- Multiplayer.
- Accounts.
- Global leaderboards.
- Mandatory cloud infrastructure.
- Paid APIs.
- Live LLM-generated trivia.
- Monetization.
- Major UI redesigns.
- Unnecessary microservices.

Do not publish or deploy publicly without CTO authorization.

Do not regress the current playable expedition.

### 20. Final delivery requirements

Provide a functioning local application with expanded content.

Report:

- Exact question count.
- Category count and distribution.
- Template count and distribution.
- Canonical entity count.
- Data sources and licenses.
- Answer-set size distribution.
- Content rejection statistics.
- Duplicate detection results.
- Expedition diversity simulation results.
- Rarity model evaluation.
- Known factual coverage limitations.
- Test and build results.
- Actual performance measurements.
- Architecture decisions.
- Remaining work.
- Screenshots of representative gameplay.
- Exact reproducible development and inspection commands.

Update the delivery record, roadmap, limitations register and architecture documentation.

Distinguish generated content, automatically validated content and independently human-reviewed content.

Do not claim V0.2 is complete if the required pipeline exists only in documentation.

Do not stop at planning or scaffolding.

The deliverable is a functional knowledge engine integrated into the existing game.

We are not trying to maximize the number of questions displayed on a README.

We are trying to make OUTLIER worth playing for hundreds of hours.

Build accordingly.