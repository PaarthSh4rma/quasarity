# QUASARITY — Executive Engineering Directive 006
## V0.4 HORIZON — A Universe Without Boundaries

### Executive decision

VOYAGER is provisionally accepted based on its engineering delivery report.

The career progression system, four spacecraft, nine mission patches, redesigned player experience, Discovery Codex, sound system and 168 passing automated cases are approved as the foundation for Horizon.

The founders have established a new release policy:

**QUASARITY V1.0 Odyssey — Founders' Edition will be the first external human playtesting release.**

Until then, development remains internal. Continue automated testing, factual verification, founder testing, browser testing and technical quality assurance.

Do not recruit external testers, distribute playtest builds, publish new deployments or claim external human acceptance before authorization.

Existing playtest and calibration functionality must be preserved for V1.0.

Read AGENTS.md, the founding specification, preceding engineering directives, VOYAGER delivery record, performance measurements and architecture decisions.

Preserve the existing implementation.

## 1. Primary objectives

Horizon must deliver:

- Daily Expedition.
- Free historical daily challenge archive.
- Wormhole shareable challenges.
- Installable PWA.
- Genuine offline startup and gameplay.
- Safe player-data import and export.
- Controlled application and content updates.
- Substantial improvement in cold-start gameplay readiness.
- Complete regression protection.

Do not undertake unrelated redesigns or infrastructure changes.

## 2. Performance is the first engineering priority

VOYAGER's throttled mobile benchmark reported:

- LCP: 748 ms.
- CLS: 0.
- Launch readiness: 12.83 seconds.
- Resource transfer through first reveal: approximately 7.18 MB.

The visual shell is fast, but gameplay readiness remains unacceptably slow.

The measurements identify eager loading of current and archival content registries as a contributing factor.

Investigate the actual dependency graph, emitted chunks, network waterfall, content payloads, duplicated data, JavaScript parsing costs and registry initialization.

Do not optimize based solely on assumptions.

Evaluate:

- Loading current gameplay content separately from historical registries.
- Lazy loading archived content on demand.
- Separate lightweight question-selection metadata and detailed content.
- Compact normalized serialization.
- Appropriate route-level code splitting.
- Removing duplicate bundled content.
- HTTP compression on representative deployment infrastructure.
- Cache reuse and versioned immutable content.
- Progressive loading of nonessential collection and history screens.

Do not automatically bundle every historical answer bank into the initial gameplay route.

Preserve historical score reproducibility and archive accessibility.

If an archived flight requires content unavailable offline, communicate that limitation and allow recovery when the relevant bundle becomes available.

Never substitute current content for historical content.

### Performance acceptance targets

Under a repeatable representative mobile test using four-times CPU slowdown, 120 ms latency and 5 Mb/s download:

- Cold gameplay readiness: target 3 seconds or less.
- LCP: 2.5 seconds or less.
- CLS: 0.1 or less.
- Reduce transferred bytes through the first reveal by at least 60% relative to the comparable VOYAGER baseline.
- No material regression in answer-validation responsiveness or animation smoothness.

Measure both compressed production-like delivery and comparable uncompressed delivery.

Report caching conditions, hardware, network parameters and whether measurements represent the first or repeat visit.

Do not claim performance targets are met merely because the landing page renders early.

Do not use decorative loading animations to conceal avoidable delays.

## 3. Daily Expedition

Implement a globally consistent daily challenge.

Requirements:

- Seven flagship-eligible questions.
- Existing deterministic rarity scoring.
- Existing standard timer rules.
- Stable question ordering.
- Explicit UTC-based daily identity.
- Version-pinned content and scoring rules.
- Reproducible question selection.
- No mandatory account or backend.
- No paid service dependency.

The daily challenge must be identical for all players using the same official challenge manifest.

Derive challenges from stable seeds and explicitly pinned content versions.

A content update must not silently change an already published daily challenge.

Design a deterministic, versioned daily schedule or manifest.

Define an official daily challenge identifier.

Handle leap years, month boundaries, year boundaries, local timezone differences, offline device-clock inaccuracies and challenge rollover during an active flight.

An active expedition must retain its original challenge after midnight.

Do not treat local device time or local scores as trusted competitive evidence.

## 4. Daily challenge archive

Provide a navigable archive containing all available official daily expeditions from the product's actual archive start date.

All archived challenges must remain freely playable.

Never fabricate historical challenges or participation records.

Display:

- Mission date.
- Completion status.
- First completed score.
- Personal best, if replayed.
- Relevant career and discovery outcomes.

Distinguish the first completed daily attempt from subsequent practice attempts.

Do not prohibit replay.

Do not create punitive streak systems.

Missed days must remain recoverable.

Use accessible calendar or chronological navigation appropriate to the existing QUASARITY design language.

## 5. Wormhole challenges

Implement reproducible user-shareable expedition challenges.

Players should be able to:

- Share a completed eligible expedition.
- Generate a challenge link.
- Open a received challenge.
- Play the same questions in the same order.
- Compare their own result with the shared result.
- Replay a challenge without an account.

A challenge identifier must encode or resolve:

- Seed or ordered question identifiers.
- Content version and checksum.
- Ruleset version.
- Scoring version.
- Mode configuration.
- Any applicable timing configuration.

Use a compact, validated and versioned serialization format.

Do not expose answers in the challenge URL.

Treat URL parameters and imported challenge data as untrusted.

Apply strict length limits, schema validation and supported-version checks.

Handle malformed, unsupported and unavailable historical challenges gracefully.

Do not execute arbitrary URL-provided content.

If a shared result includes another player's score, clearly identify it as an unverified self-reported result.

Do not claim server-side verification.

Prepare the architecture for future authenticated competition without requiring it now.

## 6. Sharing experience

Create a polished spoiler-free expedition result.

Include appropriate combinations of:

- QUASARITY branding.
- Expedition score.
- Correctness.
- Exploration waypoint.
- Rarity distribution.
- Daily mission or Wormhole identifier.
- Challenge link.

Do not disclose questions or valid answers.

Support the Web Share API where available.

Provide a reliable clipboard fallback.

If image export is implemented, generate an original branded result graphic locally and verify its output on supported browsers.

Do not require an external rendering service.

Handle denied clipboard access, unavailable sharing APIs and interrupted sharing.

Never report success before the browser confirms the action.

## 7. Genuine offline-first PWA

Implement complete progressive web application support.

Include:

- Valid web application manifest.
- Original QUASARITY icons.
- Appropriate maskable icons.
- Installable standalone experience.
- Theme and background colors.
- Service worker.
- Versioned cache management.
- Offline navigation.
- Offline startup after successful initial preparation.
- Offline flagship and Observatory gameplay.
- Local persistence during offline sessions.

The application must work after closing and reopening it without an internet connection, provided the required application and content bundles were cached successfully.

Loaded-page offline gameplay alone does not satisfy this requirement.

Never promise offline availability before the necessary assets and content have been cached.

Provide honest installation and offline-readiness information.

Use browser-appropriate installation guidance rather than pretending every browser supports the same installation prompt.

## 8. Application updates

Design a reliable update lifecycle.

New application releases must not interrupt active expeditions.

Version application assets and content bundles independently where necessary.

Use an explicit compatibility contract.

Handle:

- New application versions.
- New content versions.
- Service worker activation.
- Stale caches.
- Partial downloads.
- Interrupted updates.
- Offline operation.
- Storage eviction.
- Failed migration.
- Concurrent tabs.
- In-progress expeditions.

Avoid uncontrolled service worker activation or cache deletion that breaks historical missions.

Prefer applying updates between expeditions.

Maintain a functioning previous version when practical if an update fails.

Document the update and rollback strategy.

## 9. Historical content loading

Retain all existing content versions.

Do not require every historical bundle to be loaded during ordinary startup.

Implement an explicit historical content registry or resolver capable of loading the correct content version when needed.

Maintain:

- Original checksums.
- Original canonical IDs.
- Original questions and answer sets.
- Original rarity calculations.
- Original scoring interpretation.
- Archived expedition reports.
- Existing Discovery Codex evidence.

Preserve immutable discovery evidence where feasible without loading unnecessary historical content.

Define how offline archive availability is presented.

Historical compatibility is a mandatory requirement, not optional technical debt.

## 10. Player-data import

Implement safe import of exported player data.

Support documented compatible player schema versions.

Validate:

- File size.
- JSON structure.
- Schema version.
- Player record integrity.
- Expedition states.
- Content references.
- Scores and outcomes.
- Career aggregates.
- Achievement records.
- Spacecraft selection.
- Preferences.

Treat imports as untrusted.

Do not directly copy arbitrary properties into trusted application state.

Reject malformed or incompatible imports without damaging existing progress.

Provide a preview of the data being imported.

Require confirmation before replacing existing local progress.

Use atomic replacement or an equivalent recoverable persistence strategy.

Preserve the ability to export existing data before replacement.

Do not implement unreliable automatic merging of separate player careers.

Document that imported local records remain unverified.

## 11. Player-facing interface

Integrate the new features into Launch Control without turning it into a cluttered navigation dashboard.

Primary actions should clearly communicate:

- Daily Expedition.
- Free Exploration.
- Observatory.

Wormhole should appear naturally within sharing, challenge entry and appropriate navigation.

Preserve immediate access to the existing Star Atlas, Discovery Codex, hangar and career history.

Daily missions must retain the established cinematic space-exploration identity.

Use clear mission dates, launch states, completion indicators and replay controls.

Maintain accessible feedback and small-screen usability.

Do not force players through new onboarding before they can play.

## 12. Content policy

Preserve the existing 615-question inventory and 258-question flagship pool unless factual defects justify removal.

Modest content improvements are allowed, particularly when required for daily challenge variety.

Do not establish another large content-expansion milestone within Horizon.

Continue labeling rarity as estimated.

Do not introduce fake community statistics or simulated player rankings.

No empirical calibration can be claimed before genuine player responses exist.

## 13. Security and privacy

Retain the production Content Security Policy and existing security headers.

Review service worker security, cache scope, URL parsing, imported data, update integrity and cross-tab synchronization.

Do not weaken CSP to accommodate PWA functionality.

Do not introduce eval-based execution.

Do not add analytics, fingerprints or automatic data transmission.

Do not require cloud accounts.

No credentials or paid infrastructure may be introduced.

## 14. Verification

Preserve the existing 168 meaningful automated test cases.

Add tests for:

- Deterministic daily challenge generation.
- Cross-timezone challenge identity.
- Midnight rollover.
- Daily archive compatibility.
- First-attempt versus replay semantics.
- Wormhole encoding and decoding.
- Malformed challenge URLs.
- Historical challenge reproduction.
- Clipboard and sharing failures.
- Service worker installation.
- Offline cold startup.
- Offline expedition completion.
- Cache integrity.
- Interrupted updates.
- Active-flight update protection.
- Historical content lazy loading.
- Player-data import.
- Invalid import recovery.
- Cross-tab synchronization.
- Performance regressions.

Test the production export, not only the development server.

Expand Firefox and WebKit coverage beyond smoke tests where supported.

Do not claim real Safari or physical-device testing unless actually performed.

## 15. Required production evidence

Capture actual desktop and mobile screenshots of:

- Updated Launch Control.
- Daily Expedition briefing.
- Completed daily challenge.
- Daily challenge archive.
- Wormhole result.
- Received Wormhole challenge.
- Offline-ready state.
- Offline gameplay after reopening.
- Available update notification.
- Data import preview.
- Historical expedition report.

Capture network waterfalls or equivalent measurement artifacts demonstrating the initial loading improvements.

Include reproducible before-and-after benchmarks under equivalent conditions.

Run the complete quality pipeline.

## 16. Scope restrictions

Do not implement multiplayer, public leaderboards, cloud authentication, paid APIs, subscriptions, advertisements or cosmetic purchases.

Do not introduce a mandatory backend.

Do not recruit external playtesters.

Do not deploy a new public application or publish the local milestone without CTO authorization.

Maintain the V1.0 external playtesting policy.

## 17. Delivery report

Report:

- Completed daily challenge functionality.
- Challenge identity and versioning.
- Archive behavior.
- Wormhole implementation.
- PWA installation and offline verification.
- Service worker and update strategy.
- Data import and export compatibility.
- Historical content loading strategy.
- Actual cold-start performance improvements.
- Initial transfer sizes.
- Content and application bundle measurements.
- All automated test results.
- Cross-browser verification.
- Security review.
- Actual rendered screenshots.
- Known limitations.
- Remaining release blockers.

Update the product roadmap, architecture decisions, testing documentation and limitations register.

Clearly distinguish implemented, tested, unverified and planned features.

### Final instruction

A player should be able to discover QUASARITY, launch an expedition quickly, return tomorrow, challenge a friend, install the game and continue exploring without an internet connection.

The universe should feel accessible, persistent and alive.

We are building the product that will eventually be presented to our first external players at V1.0.

Make every milestone worthy of that ambition.

Build accordingly.