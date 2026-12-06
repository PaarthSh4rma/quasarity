# QUASARITY — Executive Engineering Directive 005
## V0.3 VOYAGER — The Exploration Experience

### Executive decision

STELLAR NURSERY has achieved its minimum engineering and content targets.

The 258-question flagship pool, 615-question total inventory, 12 knowledge categories, deterministic knowledge pipeline, rarity eligibility framework and 150 passing automated cases provide an approved foundation for the next milestone.

Independent human factual review and gameplay acceptance remain outstanding.

The next milestone is primarily a game design, interaction design and progression engineering assignment.

We have built the brain of QUASARITY.

Now build its soul.

Read AGENTS.md, all previous executive directives, the current product specification, architecture decisions, delivery reports, design tokens and limitations register.

Preserve the existing game engine, knowledge pipeline, content versions, storage compatibility, factual validation and security architecture.

Do not rebuild the application.

## 1. Product objective

Transform QUASARITY from a functional reverse-trivia application into a distinctive, premium space exploration game.

The player should experience anticipation before an expedition, tension during answer selection, satisfaction during discovery, curiosity during exploration and accomplishment after completing a mission.

The space theme must become an integrated gameplay identity rather than decorative styling.

Design quality is a primary deliverable of this milestone.

## 2. Existing interface audit

Before changing the interface, run the current production build.

Capture and inspect every existing player-facing screen at representative desktop and mobile sizes.

Evaluate:

- Visual hierarchy.
- Typography.
- Layout consistency.
- Question prominence.
- Interaction feedback.
- Navigation.
- Visual identity.
- Information density.
- Gameplay pacing.
- Accessibility.
- Small-screen behaviour.
- Emotional quality of answer reveals.
- Whether the interface resembles a game or a generic website.

Create a concise visual audit with actual screenshots and specific improvement opportunities.

Do not assume existing visual design is excellent merely because automated layout tests pass.

## 3. Creative direction

QUASARITY should evoke curiosity, scientific exploration, intelligence, wonder and the scale of the universe.

Its interface should feel like an elegantly designed civilian exploration spacecraft, not a military simulator or a generic futuristic dashboard.

Maintain the established quasar identity.

Use:

- Deep-space backgrounds.
- Carefully composed celestial illustrations.
- Restrained violet, cyan and warm solar accents.
- Crisp, highly readable typography.
- Purposeful telemetry.
- Original spacecraft silhouettes.
- Thin, meaningful navigational lines.
- Cinematic negative space.
- Subtle illumination.
- Intentional motion.
- Distinct visual compositions for different screens.

Avoid:

- Repetitive card grids.
- Excessive glassmorphism.
- Gratuitous glowing borders.
- Random decorative gradients.
- Generic AI-generated marketing copy.
- Visual noise.
- Incomprehensible science-fiction terminology.
- Decorative interfaces that obscure gameplay.
- Heavy rendering techniques without demonstrated benefit.

Every decorative element should contribute to atmosphere, hierarchy or understanding.

Create original visual assets using appropriate SVG, CSS, Canvas or other justified techniques.

Do not copy proprietary game artwork, spacecraft designs, interface assets or logos.

## 4. Exploration architecture

Implement two independent progression systems.

### Expedition progression

A single seven-round flagship expedition represents one exploratory flight.

The spacecraft advances according to the existing deterministic score outcomes.

Preserve the 700-point maximum.

Progression should make the current answer's contribution immediately understandable.

Use a documented mapping from mission score to fictional exploration distance or destination.

Do not present fictional travel mechanics as realistic astronomical calculations.

The exploration path must not imply inaccurate scientific ordering of celestial objects.

### Career progression

Persistent progression represents the player's cumulative achievements and knowledge.

Track appropriate metrics such as:

- Completed expeditions.
- Correct flagship answers.
- Cumulative flagship score.
- Best flagship expedition.
- Distinct discovered entities.
- Rarity-tier discoveries.
- Category performance.
- Unlocked spacecraft.
- Earned mission patches.
- Career exploration milestones.

Career progression must not affect competitive rarity scoring or give experienced players unfair gameplay advantages.

Observatory progress should remain separately identifiable.

Do not create exploitative retention systems, daily energy limits or punishment for inactivity.

## 5. Star Atlas

Expand the existing atlas into a visually compelling exploration system.

The initial career progression may include:

- Earthbound.
- Solar Voyager.
- Beyond Neptune.
- Interstellar Explorer.
- Galactic Pioneer.
- Quasar.

Treat these as fictional career progression ranks, not a literal scientifically scaled flight route.

Create an original atlas using celestial illustrations, orbital paths, navigational markers and appropriate spatial composition.

Display:

- Current frontier.
- Discovered destinations.
- Future destinations.
- Unlock requirements.
- Relevant exploration milestones.
- Recent expedition progress.

Support mouse, touch and keyboard interaction.

If panning or zooming is implemented, provide accessible alternatives and sensible controls.

The atlas must work on small mobile screens.

Do not introduce a heavyweight WebGL engine unless a measured requirement justifies it.

## 6. Spacecraft hangar

Create an extensible spacecraft registry and hangar.

Initial spacecraft:

### Pathfinder

The starting exploration vessel.

A compact, practical spacecraft with a recognisable silhouette.

### Voyager

A long-range exploration vessel unlocked through sustained successful exploration.

### Pulsar

A high-energy exploration vessel unlocked through exceptional rarity discoveries.

### Singularity

An advanced exploration vessel unlocked through meaningful mastery achievements.

All spacecraft are cosmetic.

No ship provides extra time, increased scores, preferential questions or scoring multipliers.

Create original, distinguishable spacecraft artwork.

Each ship should have:

- Stable identifier.
- Name.
- Description.
- Original artwork.
- Unlock condition.
- Locked and unlocked presentation.
- Selected state.

Use the selected spacecraft consistently in the hangar, expedition visualisation and relevant reports.

Do not implement purchasable ships, loot boxes or artificial resource grinding.

## 7. Achievement engine

Create a framework-independent achievement engine.

Achievements must have stable IDs, versioned definitions, deterministic unlock conditions and idempotent evaluation.

Support achievements based on:

- Expedition completion.
- Total correct answers.
- Exceptional expedition scores.
- Perfect correctness.
- High-rarity discoveries.
- Distinct entity discoveries.
- Subject mastery.
- Career milestones.

Initial achievements should include meaningful equivalents of:

- First Light.
- Escape Velocity.
- Perfect Orbit.
- Cosmic Anomaly.
- Polymath.
- The Astronomer.
- Beyond the Obvious.
- The Impossible Flight.

Review thresholds against current content availability and scoring rules.

Do not ship achievements that are impossible under the current question bank.

Clearly distinguish answering every question correctly from earning the maximum rarity score.

Award achievements exactly once.

Handle refreshes, interrupted expeditions, duplicate submissions, concurrent tabs and migrated historical data.

Backfill achievements from verifiable historical records where appropriate.

Do not invent historical events that were never recorded.

## 8. Discovery Codex 2.0

Transform the existing Codex into a meaningful personal knowledge collection.

Create intentional browsing and detail experiences for discovered entities.

Support:

- Search.
- Category filters.
- Collection progress.
- Rarity filters.
- Discovery chronology.
- Recently discovered entities.
- Canonical entity details.
- Verified factual descriptions.
- Source attribution.
- Related discoveries where supported by existing data.

Distinguish entity identity from discovery events.

An entity may be common in one question and rare in another.

Do not assign a permanent universal rarity classification to an entity simply because it was discovered through a particular question.

Where useful, show the player's best recorded rarity result for that entity, explicitly labelled as such.

Avoid inventing educational descriptions, classifications or relationships.

If source-backed information is unavailable, display a simpler entry.

The Codex should remain a knowledge collection rather than a generic collection of achievement cards.

## 9. Personal knowledge profile

Introduce a lightweight player knowledge profile.

Show relevant performance information such as:

- Questions attempted by category.
- Correct answers by category.
- Correctness rate.
- Mean rarity score among correct flagship answers.
- Distinct entities discovered.
- Recent performance.

Separate correctness from rarity.

A player who frequently answers correctly but chooses familiar answers has a different knowledge profile from a player who takes greater risks for obscure answers.

Use minimum sample requirements before describing category strengths or weaknesses.

Do not report confident mastery assessments from one or two questions.

Do not imply comparisons against other players without actual community data.

Any visual radar or chart must have accessible textual equivalents.

## 10. Launch Control redesign

Make the landing experience exceptional.

The primary composition should communicate immediately:

- The QUASARITY identity.
- The central rare-answer mechanic.
- The promise of free unlimited gameplay.
- A clear action to start playing.

Retain the two-interaction maximum for launching an expedition.

The interface should communicate the presence of a larger universe without overwhelming first-time players.

Provide meaningful access to:

- Flagship Expedition.
- Observatory.
- Star Atlas.
- Discovery Codex.
- Hangar.
- Mission History.
- Settings.

Do not make players navigate a complex dashboard before playing.

Do not introduce a lengthy mandatory tutorial.

Use concise optional onboarding.

## 11. Active gameplay redesign

The question remains the dominant element.

The gameplay screen should communicate:

- Current round.
- Remaining time.
- Expedition score.
- Current spacecraft.
- Exploration progress.
- Answer input.
- Available player actions.

Maintain immediate input focus where appropriate.

Do not allow decorative spacecraft animations to interfere with typing or input responsiveness.

Keep the timer understandable and visible without causing unnecessary visual stress.

Preserve exact deadline semantics, ambiguity clarification, pass handling and duplicate-submission protection.

Mobile users must be able to answer comfortably while the on-screen keyboard is present.

Test focus behaviour, viewport resizing and touch interactions.

## 12. Answer reveal experience

Create emotionally distinct answer reveals.

A correct answer should feel satisfying.

A rare answer should feel exceptional.

An incorrect answer should feel informative rather than humiliating.

Support distinct, restrained feedback for:

- Common.
- Uncommon.
- Rare.
- Epic.
- Legendary.
- Quasar.
- Incorrect.
- Ambiguous.
- Passed.
- Timeout.

Communicate each result through typography, text, iconography, motion and sound where enabled.

Do not rely on colour alone.

A Quasar-tier discovery may receive a brief signature celestial animation and a distinctive synthesized audio cue.

Preserve the player's ability to advance immediately.

Do not force lengthy animation sequences.

Explain factual qualification and estimated rarity clearly without displaying misleading player statistics.

## 13. Expedition report

Make the final report feel like a completed exploration mission.

Show:

- Total score.
- Correctness.
- Individual round outcomes.
- Rarity distribution.
- Exploration destination or flight progress.
- Strongest discovery.
- Missed opportunities.
- Alternative valid answers.
- Newly unlocked achievements.
- Newly discovered entities.
- Newly unlocked spacecraft, where applicable.

Provide a clear replay action.

Improve spoiler-free sharing.

A shared result should communicate the game's identity, expedition outcome and rarity profile without exposing questions or answers.

Do not claim global percentile ranks or community comparisons.

## 14. Original audio design

Create a lightweight, optional synthesized sound system.

Consider:

- Launch initiation.
- Answer submission.
- Correct-answer confirmation.
- Rare discovery.
- Quasar discovery.
- Expedition completion.
- Achievement unlock.

Use Web Audio or appropriately licensed original assets.

Avoid copyrighted music and sound effects.

No intrusive autoplay before user interaction.

Provide independent controls for sound effects and ambient audio if both are implemented.

Persist preferences.

Respect browser autoplay policies.

The complete game must remain usable and understandable with sound disabled.

## 15. Motion system

Create reusable motion tokens and animation conventions.

Use motion for:

- Launch transitions.
- Spacecraft propulsion.
- Exploration advancement.
- Answer feedback.
- Achievement unlocks.
- Mission completion.

Keep motion responsive, brief and interruptible.

Avoid constantly animated backgrounds that waste resources or distract from questions.

Respect prefers-reduced-motion and the player's saved motion preference.

Reduced-motion mode must preserve all gameplay information and functionality.

No important event may be communicated solely through animation.

## 16. Persistence and historical compatibility

Extend the existing storage model with explicit versioned migrations.

Preserve:

- Existing player identity.
- Archived expeditions.
- Original scoring versions.
- Existing discoveries.
- Settings.
- Content-version compatibility.

Persist spacecraft selection, achievement records and career progression safely.

Derive career statistics from authoritative local records where feasible.

Avoid maintaining inconsistent duplicated state.

Ensure interrupted writes, corrupted records, reloads and concurrent tabs cannot duplicate achievements or career rewards.

Preserve export and reset behaviour.

Document all new persistence contracts.

## 17. Difficulty and gameplay balancing

The Stellar Nursery simulation reported excessive concentration in intermediate difficulty.

Evaluate the existing difficulty model and expedition composition.

Determine whether this reflects actual gameplay difficulty, heuristic categorization or sampler configuration.

Introduce more meaningful difficulty diversity only where justified by evidence.

Do not artificially reclassify questions to satisfy a distribution target.

Do not introduce adaptive difficulty into the standard comparable flagship expedition without a clear game-mode distinction.

Retain transparent difficulty limitations until sufficient human observations exist.

## 18. Content maintenance

Continue modest, quality-driven content expansion alongside Voyager where practical.

Prioritize underrepresented astronomy, geography, chemistry and technology questions.

Do not impose another large mandatory question-count target for this milestone.

Preserve the existing 258 flagship questions and 615 total questions unless factual review identifies defects.

Do not regress category diversity or introduce unranked prompts into flagship gameplay.

Use the existing playtest system and independent review packages.

Do not fabricate playtest observations.

## 19. Performance and accessibility

Preserve the lightweight local-first architecture.

Measure actual performance before introducing rendering libraries.

Conduct representative mobile performance measurements, including throttled conditions where available.

Measure:

- Initial content loading.
- LCP.
- CLS.
- Runtime interaction responsiveness.
- Animation performance.
- Bundle size.
- Memory usage where practical.

Target the previously established performance and accessibility requirements.

Verify:

- Keyboard-only navigation.
- Reduced motion.
- Contrast.
- Accessible names.
- Screen-reader semantics.
- Touch targets.
- Mobile keyboard behaviour.
- 320-pixel layouts.

Add Playwright WebKit and Firefox coverage where the environment supports their installation and execution.

Clearly distinguish WebKit automation from actual Safari testing.

Do not claim physical-device testing unless performed.

## 20. Visual acceptance process

Capture actual before-and-after screenshots of:

- Launch Control.
- Active gameplay.
- Common answer reveal.
- Legendary answer reveal.
- Quasar answer reveal.
- Incorrect answer reveal.
- Expedition report.
- Star Atlas.
- Discovery Codex.
- Entity detail.
- Spacecraft hangar.
- Achievement unlock.
- Knowledge profile.
- Settings.

Capture representative desktop and mobile versions.

Inspect the resulting screenshots directly.

Perform real end-to-end playthroughs.

Record short gameplay videos or Playwright traces where practical to demonstrate movement, pacing and progression.

Do not submit conceptual mockups as implementation evidence.

Do not describe the visual experience as exceptional without identifying the specific design improvements delivered.

## 21. Testing and regression protection

Preserve all 150 existing meaningful automated cases.

Add appropriate coverage for:

- Career progression.
- Achievement eligibility.
- Duplicate achievement prevention.
- Historical achievement backfill.
- Spacecraft unlock conditions.
- Spacecraft selection.
- Persistence migration.
- Category statistics.
- Discovery details.
- Reduced motion.
- Audio settings.
- Concurrent tabs.
- Mobile gameplay.
- Cross-browser behaviour.

Run the full existing verification pipeline.

Retain existing security policies and licensed data attribution.

Do not weaken tests to accommodate the redesign.

## 22. Scope restrictions

Do not implement:

- Multiplayer.
- Global leaderboards.
- Cloud accounts.
- Paid services.
- Subscriptions.
- Advertisements.
- Artificial gameplay limits.
- Cosmetic purchases.
- Live LLM trivia generation.
- Unnecessary backend infrastructure.
- Social networking systems.

Daily Expedition, Wormhole and full offline-startup PWA functionality remain planned for Horizon.

Do not publicly push or deploy this milestone without CTO authorization.

## 23. Delivery report

Report:

- Visual audit findings.
- Before-and-after design changes.
- Completed progression functionality.
- Spacecraft and unlock conditions.
- Achievement definitions.
- Career progression rules.
- Codex improvements.
- Knowledge profile methodology.
- Motion and audio implementation.
- Storage migrations.
- Content changes.
- Gameplay balancing decisions.
- Automated test results.
- Cross-browser results.
- Actual performance measurements.
- Rendered screenshots.
- Gameplay recordings or traces where available.
- Accessibility findings.
- Known limitations.
- Remaining release blockers.

Distinguish implemented functionality from design proposals and unverified assumptions.

Update the architecture decisions, roadmap, product documentation and limitations register.

## Final instruction

A passing build is expected.

Passing tests are expected.

A working game engine is expected.

Those are no longer the differentiators.

The differentiator is how the player feels when their spacecraft accelerates after they remember an answer that almost nobody else would think of.

Make discovery satisfying.

Make exploration memorable.

Make the universe worth returning to.

Build QUASARITY like a game people will remember.