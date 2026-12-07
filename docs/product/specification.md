# QUASARITY — Current product identity

The knowledge exploration game. **Extraordinary answers. Extraordinary distances.** The working name combines quasar and rarity and awaits trademark and domain clearance. [Directive 003](directive-003.md) supersedes the historical name, tagline and content strategy below. Flagship expeditions use seven eligible rarity questions. Observatory offers untimed practice at 60 points per correct answer from the wider unranked bank.

[Directive 004](directive-004.md) expands the flagship pool and formalizes local review. Estimated rarity combines contextual judgment with optional familiarity evidence. Archived flights retain their original content and scores. A volunteer can explicitly capture and export observations locally.

[Directive 005](directive-005.md) adds a career atlas, mission patches and unlockable cosmetic spacecraft. Career propulsion comes from completed flagship flights. The optional sound effects and motion settings support the same gameplay interactions.

# PROJECT OUTLIER
## Founding Product Specification & Engineering Mandate — V1.0

### 0. Your role

You are the founding engineering team of OUTLIER.

You report to a human CTO and a CEO/product director. You are responsible for architecture, implementation, quality assurance, technical documentation, security, performance and engineering delivery.

You are not building a throwaway prototype, a hackathon submission, a generic AI-generated website or a portfolio mockup.

You are building the foundation of a world-class consumer trivia game that could eventually support hundreds of thousands of players.

Treat the project with the engineering discipline of a serious technology company and the design sensibility of an independent AAA-quality game studio.

Challenge poor architectural assumptions. Make considered engineering decisions. Document meaningful trade-offs. Do not introduce complexity merely to appear sophisticated.

**Our objective is excellence, not the maximum number of generated lines of code.**

### 1. Product identity

Product name: OUTLIER

Tagline: The universe rewards those who think differently.

OUTLIER is an original, free, unlimited reverse-trivia game where players are rewarded for providing rare but factually correct answers to open-ended questions.

Knowledge powers exploration. Every correct answer advances the player's spacecraft through a stylised universe. More obscure answers provide greater progression.

OUTLIER takes inspiration from reverse-trivia games but must establish its own identity, original content, mechanics, intellectual property, interface and technical architecture.

Never scrape proprietary question banks, copy protected assets, reverse engineer private APIs or circumvent another game's payment system.

### 2. Non-negotiable product principles

- Unlimited free single-player gameplay.
- No subscriptions, gameplay quotas, advertisements or artificial energy systems.
- No mandatory accounts for single-player gameplay.
- No mandatory paid third-party APIs.
- No mandatory LLM dependency.
- No fabricated player statistics or popularity percentages.
- No dishonest progress indicators or fake functionality.
- No inaccessible or unusable mobile experience.
- No unnecessary collection of personal information.
- No sacrificing correctness for development speed.
- No placeholder buttons or misleadingly incomplete features in release builds.

The product must remain playable if every optional external integration becomes unavailable.

### 3. Engineering philosophy

Follow established software engineering principles wherever practical:

- SOLID.
- DRY.
- KISS.
- YAGNI.
- Separation of concerns.
- Dependency inversion.
- Composition over inheritance.
- Explicit contracts.
- High cohesion and low coupling.
- Testability.
- Defensive programming.
- Secure defaults.
- Reproducible builds.
- Progressive enhancement.
- Accessibility by design.

The codebase must be reusable, extendable, portable and modular.

Avoid giant components, giant service classes, deeply nested conditionals, unnecessary abstractions and business logic embedded directly inside UI components.

Do not use microservices unless an actual scaling requirement justifies them.

Prefer a modular monolith and independently testable domain packages.

Never implement distributed infrastructure to solve a problem that does not yet exist.

### 4. Architecture

Use a TypeScript-first web application with a Python-based knowledge ingestion and validation pipeline.

Preferred initial technologies:

- Next.js with TypeScript.
- Tailwind CSS and CSS custom properties.
- Motion for considered UI animations.
- IndexedDB for local persistence.
- Zod for runtime schema validation.
- Python for data ingestion, transformation and offline content generation.
- Vitest for domain and frontend tests.
- Playwright for end-to-end tests.
- Pytest for data pipeline tests.
- GitHub Actions for continuous integration.
- PWA support for offline gameplay and installation.

Use current mutually compatible stable dependencies. Verify their compatibility rather than blindly installing the newest versions.

Structure the repository approximately as follows, adapting where justified:

    outlier/
      apps/
        web/
      packages/
        game-engine/
        scoring-engine/
        question-engine/
        answer-validator/
        knowledge-schema/
        design-system/
        shared/
      data/
        sources/
        curated/
        generated/
        manifests/
      tools/
        ingestion/
        validation/
      tests/
        integration/
        e2e/
      docs/
        architecture/
        product/
        design/
        decisions/
      .github/
        workflows/
      AGENTS.md
      README.md
      CHANGELOG.md

Single-player gameplay must initially be capable of running entirely in the browser using versioned local content bundles.

Provide clean interfaces for a future FastAPI backend, PostgreSQL database, multiplayer server and global statistics service.

Do not implement these services until their functionality requires them.

Separate trusted competitive gameplay from untrusted local gameplay. Never assume browser-computed scores are secure enough for global competitive leaderboards.

### 5. Core gameplay

The standard expedition consists of seven rounds.

Each round displays one open-ended factual question with multiple valid answers.

Example:

Name a natural satellite of Jupiter.

The player's answer is evaluated against a factual answer set.

Each round produces one of the following outcomes:

- Valid answer.
- Invalid answer.
- Ambiguous answer.
- Passed question.
- Timed-out question.

Valid answers receive a deterministic rarity score between 0 and 100. Invalid answers, passes and timeouts receive zero points.

The standard expedition should therefore have a maximum base score of 700.

Begin with a configurable 25-second round timer. Provide untimed accessibility and practice options.

Implement an explicit game state machine covering:

- Initialization.
- Mission selection.
- Round introduction.
- Active question.
- Answer submission.
- Validation.
- Result reveal.
- Transition.
- Expedition completion.
- Interrupted or resumed session.

Handle race conditions involving timers, duplicate submissions, refreshes, rapid interaction and navigation.

Never allow a single round to award points twice.

The gameplay engine must be independent of React and independently testable.

### 6. Game modes

Design a shared game-mode contract capable of supporting the following modes without rewriting core logic.

**Initial release:**

Daily Expedition — A globally consistent seven-question daily challenge with versioned, deterministic question selection.

Free Exploration — Unlimited repeatable expeditions with question-history-aware sampling.

Observatory — Untimed exploration and educational practice.

Wormhole — Reproducible, shareable challenge seeds with content and ruleset versioning.

**Future releases:**

Deep Space — Survival gameplay with escalating difficulty.

Lightspeed — Rapid timed trivia.

Constellations — Category-specific campaigns and knowledge mastery.

Black Hole — Expert difficulty expeditions.

First Contact — Real-time multiplayer.

Mission Control — Custom question creation and sharing.

Only expose completed modes as functional gameplay options.

Survival-mode lives are permitted as game rules, never as a restriction on how often someone may play.

### 7. Knowledge engine

The long-term competitive advantage of OUTLIER is its knowledge engine.

Do not rely solely on manually authored questions or live LLM generation.

Build a structured, versioned knowledge system that supports:

- Canonical entity identifiers.
- Entity types.
- Human-readable names.
- Alternative names.
- Historical names where contextually appropriate.
- Aliases and abbreviations.
- Relationships.
- Factual attributes.
- Source references.
- Dataset licensing.
- Verification dates.
- Dataset versions.
- Relevant time boundaries.

Initial knowledge domains should include:

- Geography.
- Astronomy.
- History.
- Science.
- Mathematics.
- Technology.
- Sport.
- Literature.
- Cinema.
- Language.
- Nature.
- General knowledge.

Choose initial categories based on the availability of reliable, legally usable datasets.

Every question must have a well-defined validity predicate or explicitly curated answer set.

For example, a structured country dataset could generate questions involving continents, borders, area, population, capitals, names and geographical properties.

Question templates must generate both the natural-language prompt and its corresponding answer set.

Do not confuse linguistic variation with meaningful question diversity.

### 8. Question quality

Create a rigorous question quality pipeline.

Every question must pass checks for:

- Factual correctness.
- Clear wording.
- Unambiguous interpretation.
- Appropriate answer-set size.
- Duplicate and near-duplicate detection.
- Source availability.
- Temporal consistency.
- Category balance.
- Difficulty suitability.
- Answer diversity.
- Alias integrity.

Reject questions containing unverifiable claims, disputed assumptions without explicit framing, missing data or misleading premises.

For questions about dynamic facts, include the relevant reference date or dataset snapshot.

Do not silently invent missing factual data.

Target at least 300 genuinely distinct, validated playable questions across eight or more categories for the initial release.

Build procedural templates capable of expanding the content pool substantially.

If the quality threshold cannot be met, deliver fewer trustworthy questions and clearly disclose the shortfall rather than manufacture low-quality filler.

Unlimited gameplay means unlimited sessions, not an unsupported claim of infinitely many unique factual questions.

### 9. Answer validation engine

Answer validation is mission-critical.

Implement a layered, deterministic validation system:

1. Unicode normalization.
2. Case normalization.
3. Whitespace normalization.
4. Context-appropriate punctuation handling.
5. Exact canonical matching.
6. Exact alias matching.
7. Conservative fuzzy matching.
8. Ambiguity detection.
9. Contextual validity checking.

Incorrect answers must not receive credit merely because they resemble a correct answer.

Avoid unrestricted substring matching.

Short answers require stricter matching rules.

Handle diacritics, spelling variants, transliteration and common abbreviations where appropriate.

For example:

- United States of America and USA may identify the same canonical entity.
- Congo may be ambiguous depending on the question.
- Guinea must not be incorrectly accepted as Equatorial Guinea.
- Austria and Australia must remain distinct.
- Mercury must be interpreted according to the question's domain.

If multiple plausible matches remain, return an ambiguity outcome rather than silently choosing one.

Provide a structured validation response including:

- Verdict.
- Canonical entity ID.
- Matched answer.
- Matching method.
- Relevant confidence or ambiguity information.
- Reason.
- Score eligibility.

Maintain extensive adversarial tests for false acceptance and false rejection.

Never use an LLM as the sole authority for factual correctness.

### 10. Rarity scoring engine

Build a dedicated, versioned rarity scoring system.

OUTLIER initially lacks real player response statistics. Consequently, initial rarity must be explicitly labelled as estimated rarity.

Create defensible question-specific priors from curated prominence rankings, appropriately licensed popularity datasets and contextual answer salience.

Do not display invented percentages representing nonexistent players.

Use normalized rarity rankings or normalized information-theoretic surprisal to produce scores between 0 and 100.

Ensure that:

- Rarer answers never score lower than more common answers under the same scoring snapshot.
- Canonical aliases receive identical scores.
- Scoring is deterministic.
- Scores are comparable across questions.
- All-equal or sparse rarity priors have explicitly defined fallback behavior.
- Missing popularity information is not automatically interpreted as extreme rarity.
- Question-set size does not create unreasonable scoring advantages.
- Historical challenges retain their original scoring versions.

Initial rarity tiers:

- Common.
- Uncommon.
- Rare.
- Epic.
- Legendary.
- Outlier.

Document the exact mathematical model, its assumptions, limitations and versioning.

Future player-driven scoring should incorporate observed response frequencies, Bayesian smoothing, minimum sample thresholds, abuse resistance and versioned challenge snapshots.

Do not implement simulated live player statistics.

### 11. Exploration and progression

The space theme is a functional product mechanic, not cosmetic decoration.

Each expedition represents a journey through the universe.

Correct answers produce propulsion. Rarer answers produce stronger propulsion.

Implement a deterministic mapping between expedition score and visual exploration progress.

Design an expandable progression system containing:

- Celestial destinations.
- Mission patches.
- Discovery milestones.
- Spaceship unlocks.
- Knowledge achievements.
- Personal records.
- Expedition history.
- Category mastery.

Initial destinations may include Earth, the Moon, Mars, the asteroid belt, Jupiter, Saturn, the outer Solar System and interstellar space.

Use factual astronomical information where educational claims are made.

Clearly distinguish fictional game propulsion mechanics from real astronomical distances and travel times.

Progression must reward knowledge and exploration rather than exploitative engagement mechanics.

Do not create punishment systems for missing daily challenges.

### 12. Discovery Codex

Create a persistent personal knowledge encyclopaedia.

When players discover selected entities through correct answers, unlock a corresponding discovery entry.

An entry may contain:

- Canonical name.
- Category.
- Brief factual description.
- Source reference.
- Discovery date.
- Expedition reference.
- Relevant rarity classification.
- Related entities.

Support searching, filtering and collection progress.

Use verified facts. Do not generate unsupported educational content.

The Discovery Codex should make players feel that they are accumulating knowledge rather than simply accumulating points.

### 13. Design mandate

OUTLIER must look and feel like a premium space exploration game.

Visual inspirations include the atmosphere of Interstellar, the navigational interfaces of Elite Dangerous, the functional science-fiction design of Alien: Isolation and the exploration philosophy of No Man's Sky.

These are references for principles only. Create an original visual identity and do not copy proprietary assets.

Design characteristics:

- Deep near-black backgrounds.
- Restrained violet and indigo accents.
- Cyan telemetry details.
- Warm solar highlights.
- High-contrast readable typography.
- Subtle star fields.
- Original celestial illustrations.
- Carefully controlled visual depth.
- Generous breathing room.
- Strong hierarchy.
- Purposeful asymmetry where appropriate.
- Responsive, cinematic composition.

Suggested typography:

- Space Grotesk for display text.
- Inter for general interface text.
- JetBrains Mono for telemetry and numerical information.

Use appropriately licensed fonts and assets.

Avoid:

- Generic SaaS dashboard layouts.
- Excessive rounded cards.
- Overused glassmorphism.
- Random decorative gradients.
- Decorative badges without purpose.
- Emoji-based primary iconography.
- Excessive glowing borders.
- Stock AI-generated marketing language.
- Gratuitous animation.
- Interfaces that resemble default component library examples.

Create design tokens covering color, spacing, typography, elevation, borders, motion and interaction states.

Develop a small, consistent component system.

The interface must feel authored rather than assembled.

### 14. Player experience

Design and implement the complete end-to-end player journey.

Required screens:

**Home / Launch Control**

A cinematic but fast-loading entry point. A clear primary action launches the player directly into gameplay.

**Expedition Selection**

Display available game modes, meaningful descriptions and configuration options.

**Mission Briefing**

A short, skippable transition explaining the selected challenge.

**Active Gameplay**

The question is the dominant visual element. The answer input is immediately accessible. The timer, progression and score are visible without competing with the question.

**Answer Reveal**

Show correctness, canonical answer, rarity tier, score gained and expedition movement.

Provide meaningful feedback without unnecessary delays.

**Expedition Report**

Include total score, performance breakdown, strongest discoveries, missed questions and alternative valid answers.

Provide a shareable, spoiler-free result.

**Star Atlas**

A visual representation of unlocked destinations and exploration progress.

**Discovery Codex**

A browsable collection of discovered knowledge.

**Mission History and Settings**

Persistent player statistics, previous expeditions, audio preferences, motion preferences, timing options and data controls.

Every screen requires intentional empty, error, loading, interrupted and offline states where applicable.

A first-time player should be able to start an expedition within two meaningful interactions.

### 15. Motion, audio and interaction

Use motion to communicate meaning.

Examples include:

- Spacecraft acceleration after a correct answer.
- Distinct visual feedback for exceptional rarity.
- Smooth progression along the star atlas.
- Restrained question transitions.
- Responsive keyboard and pointer interaction.

Avoid making players wait for lengthy animations.

Support reduced-motion preferences.

If audio is implemented, use original, synthesized or appropriately licensed sound effects and ambient audio.

Provide immediate mute controls. Do not autoplay intrusive audio before user interaction.

Maintain keyboard-first usability.

Support Enter to submit, appropriate focus restoration and accessible navigation.

Do not introduce keyboard shortcuts that interfere with ordinary text entry.

### 16. Persistence and offline gameplay

Persist local progress, settings, discovered entities, question exposure history and resumable expeditions.

Use versioned storage schemas and explicit migration paths.

Implement:

- Safe session restoration.
- Exportable player data.
- Validated data import.
- Explicit reset controls.
- Recovery from corrupted or outdated data.
- PWA installation.
- Offline content caching.
- Controlled application updates.

Local player data must remain local unless the player explicitly chooses a future synchronization feature.

Do not require a cloud backend merely to remember a player's preferences.

### 17. Fairness, security and privacy

Treat local scores as unverified.

The browser may contain answer datasets to enable offline gameplay. Do not pretend this design provides competitive anti-cheat security.

Future competitive play must use server-authoritative questions, validation, timing and scoring.

Document the threat model for both architectures.

Implement reasonable input validation, safe rendering, dependency auditing, storage validation and content security controls.

Never commit API credentials.

Do not introduce user tracking, fingerprinting or unnecessary third-party analytics.

Design future public question-sharing systems to support content moderation and abuse prevention.

### 18. Accessibility and performance

Target WCAG 2.2 AA where applicable.

Verify:

- Keyboard navigation.
- Visible focus states.
- Semantic HTML.
- Screen-reader usability.
- Sufficient color contrast.
- Responsive typography.
- Touch target sizing.
- Reduced motion.
- Timer accessibility.
- Feedback that does not rely on color alone.

Support mobile screens as small as 320 CSS pixels wide through large desktop displays.

Test desktop and mobile Safari and Chromium-compatible browsers.

Avoid heavy 3D rendering where lightweight CSS, Canvas or SVG provides equivalent quality.

Treat performance as a feature.

Target:

- Lighthouse performance score of 90 or higher on a representative mobile configuration.
- LCP of 2.5 seconds or better under documented test conditions.
- CLS of 0.1 or lower.
- Responsive interactions without noticeable input latency.
- Lazy loading of nonessential content.
- Efficient dataset loading and caching.

These are measured targets, not claims that may be asserted without testing.

### 19. Testing and quality assurance

Testing is mandatory.

Unit-test the question engine, answer validator, scoring engine, game state machine, deterministic randomness and persistence migrations.

Integration-test gameplay, data loading, question generation, session recovery and mode configuration.

End-to-end test:

- Starting an expedition.
- Correct answers.
- Incorrect answers.
- Ambiguous answers.
- Timeout handling.
- Passing a question.
- Duplicate submission prevention.
- Completing an expedition.
- Unlimited replay.
- Daily challenge consistency.
- Refresh and resume.
- Offline gameplay.
- Shareable challenge reproduction.
- Mobile layouts.
- Keyboard-only navigation.

Add property-based testing where valuable, particularly for scoring invariants, seeded generation and answer normalization.

Run automated accessibility checks.

Capture actual rendered screenshots at representative mobile and desktop viewport sizes.

Inspect screenshots for layout, overflow, typography, spacing, contrast and visual quality.

Do not claim visual verification if the application was not rendered.

Do not delete meaningful tests merely to make the test suite pass.

### 20. Engineering workflow

Maintain:

- AGENTS.md containing permanent repository engineering rules.
- README.md with reproducible setup and development instructions.
- Architecture documentation.
- Product specification.
- Design system documentation.
- Knowledge dataset manifests.
- Source and license attribution.
- Architecture Decision Records.
- Development roadmap.
- CHANGELOG.md.
- Known limitations register.
- Testing instructions.
- Deployment documentation.

Configure continuous integration for linting, type checking, unit tests, data validation and production builds.

Use meaningful commits.

Do not perform destructive Git operations without authorization.

Do not push to external repositories, publish publicly, purchase infrastructure or use paid APIs without CTO approval.

### 21. Delivery strategy

Implement the product through independently verifiable milestones.

**Milestone 0 — Foundation**

Inspect the repository. Establish the architecture, engineering rules, dependency strategy, product specification, design system, testing configuration and development environment.

**Milestone 1 — Gameplay vertical slice**

Deliver one genuinely polished, playable seven-round expedition with a small verified question bank, correct validation, rarity scoring, progression and a complete expedition report.

The entire gameplay loop must function before expanding the feature set.

**Milestone 2 — Knowledge engine**

Implement the structured data model, ingestion pipeline, question templates, quality validation, expanded question bank and reproducible content builds.

**Milestone 3 — Exploration**

Implement the star atlas, persistent progression, Discovery Codex, mission history and achievement foundations.

**Milestone 4 — Release experience**

Implement the remaining initial game modes, challenge sharing, offline gameplay, persistence controls, accessibility, responsive polish and comprehensive tests.

**Milestone 5 — Release audit**

Perform a full engineering, gameplay, content quality, security, accessibility and visual design audit.

Fix identified issues before describing the application as release-ready.

Do not build multiplayer, cloud authentication, global leaderboards or future game modes during these milestones unless explicitly authorized.

### 22. Definition of done

A feature is complete only when:

- It works end-to-end.
- It has meaningful test coverage.
- It handles relevant edge cases.
- It is accessible.
- Its responsive layout has been verified.
- Its failure behavior is intentional.
- Its code is maintainable.
- Its limitations are documented.
- Its UI meets the product design standard.

Generating code is not completion.

Passing a build is not completion.

Displaying a functional-looking button is not completion.

A screenshot of a beautiful interface is not completion.

Completion means a real player can use the feature successfully.

### 23. Reporting requirements

At the end of each implementation milestone, report:

- Features completed.
- Architectural decisions and their justification.
- Files and modules introduced or changed.
- Commands actually executed.
- Test results.
- Build results.
- Screenshots and visual verification, where available.
- Data sources and content verification status.
- Performance measurements, where available.
- Known defects.
- Technical debt.
- Security implications.
- Remaining work.
- Exact commands required to run the application locally.

Clearly distinguish completed, tested, partially implemented, unverified and planned functionality.

Never fabricate test results, performance measurements, factual verification or deployment status.

### 24. Immediate instruction

Begin with Milestone 0 and proceed into Milestone 1.

Read the existing repository before making assumptions.

Write the architecture decisions and permanent engineering instructions first.

Then implement a complete, polished gameplay vertical slice.

Do not stop after writing a plan or scaffolding the application. Deliver functioning software.

Do not rush into implementing ten game modes, hundreds of achievements or multiplayer infrastructure before establishing that the core gameplay is enjoyable.

Make the first seven-question expedition feel exceptional.

Run the application. Play through it. Test it. Render it at mobile and desktop sizes. Inspect the results. Fix what is broken.

Report honestly on what was achieved.

We are building something intended to last.

Build accordingly.
## HORIZON delivery and external testing

Daily Expeditions use an append-only UTC schedule and retain the original question order, timer and scoring rules. The Daily archive keeps first completions and replay bests. Wormhole links reproduce the original order and carry only an unverified reference score. Offline play becomes available after the current release and question bank are cached. Settings offers a validated import preview before local replacement.

Development, factual review, founder testing and automated verification remain internal until V1.0 Odyssey — Founders’ Edition. Authorization for that release governs the first external human playtesting. Playtest feedback and first-answer calibration remain available on-device.
