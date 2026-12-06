# QUASARITY V0.3 VOYAGER delivery

VOYAGER adds a persistent exploration career, four cosmetic spacecraft, nine mission patches, a navigable Star Atlas and a source-backed Discovery Codex. The same 615 questions, including 258 flagship questions, run through the existing validation, scoring and composition rules. The production export is local.

## What changed on screen

| Experience | Change |
| --- | --- |
| Launch Control | The assigned spacecraft crosses the planet's illuminated horizon. Flagship and Observatory actions are visible without entering a dashboard. The opening scene is rendered in the static HTML. Flight actions become available when the question registry and local save are ready. The start sequence still takes two actions, and flight instructions are optional. |
| Briefing and gameplay | The briefing explains the selected mode and shows the assigned vessel. The game keeps the prompt, answer field and remaining time legible. A compact instrument row provides score, vessel and the next waypoint on mobile. |
| Answer reveal | Each rarity tier has a named label, symbol and restrained presentation. Legendary uses solar accents, and Quasar has an orbital sigil and a short optional cue. Incorrect, passed and timed-out rounds have distinct copy and a clear continuation. Ambiguity is a live clarification in the still-active round. |
| Expedition report | The flight score, correctness, strongest discovery and rarity distribution precede the round log. The log gives valid alternatives and review material. New discoveries, patches and vessels appear when the saved flight earned them. The share string includes score, correctness, waypoint and rarity distribution without prompts or answers. |
| Star Atlas, hangar and profile | The atlas separates current, charted and future frontiers. Keyboard- and touch-operable markers expose each requirement. Hangar inspection and cosmetic selection use four original vessel drawings. The profile separates correctness from estimated rarity. |
| Discovery Codex | Search accepts names and aliases. Filters combine category, best recorded rarity and chronology. Each detail ties the first discovery and its evidence to an immutable question version. Related entries appear only when the underlying data has a relationship and the player has found both entities. |

The visual audit includes the original production screenshots, screen-by-screen findings and the exact starting commit. [Baseline audit](design/voyager-audit.md)

## Flight and career rules

A flagship flight has seven rounds and a 700-point maximum. Its progress bar uses score / 700. Waypoints trigger at 0, 100, 200, 300, 400, 500, 600 and 700 points in order from Earth orbit, the Moon, Mars, the asteroid belt, Jupiter, Saturn and the outer worlds to interstellar space. Observatory uses 60 practice points per correct answer and a 420-point maximum, with no simulated departure into those waypoints. The route is fictional and carries no real distances or travel-time claims.

Career frontiers use completed flagship propulsion. Earthbound begins at 0; Solar Voyager at 200; Beyond Neptune at 1,800; Interstellar Explorer at 4,500; Galactic Pioneer at 9,000; and Quasar at 16,000. The atlas shows the frontier, its requirement, the remaining propulsion to the next frontier and recent flagship flights. Completing an Observatory session increments separate practice counters. Career progress supplies no scoring, timing or sampling advantage.

| Spacecraft | Unlock requirement |
| --- | --- |
| Pathfinder | Starting survey vessel. |
| Voyager | Five completed flagship flights and 24 correct answers total. |
| Pulsar | Six Quasar results across at least four different entities. |
| Singularity | 30 distinct flagship discoveries and five correct answers in each of six categories. |

| Mission patch | Requirement |
| --- | --- |
| First Light | Complete a flagship flight. |
| Escape Velocity | Earn 400 propulsion in a flagship flight. |
| Perfect Orbit | Answer all seven questions correctly in one flagship flight. |
| Cosmic Anomaly | Earn a Quasar result in a completed flagship flight. |
| Polymath | Answer at least three questions correctly in each of six categories. |
| The Astronomer | Six correct Astronomy answers and four distinct Astronomy discoveries. |
| Beyond the Obvious | Legendary or Quasar results for ten distinct entities. |
| The Impossible Flight | Earn 700 propulsion in a single flagship flight. |
| Beyond Neptune | Accumulate 1,800 completed flagship propulsion. |

Versioned achievement definitions evaluate stable IDs against saved evidence and return records once. The tests exercise all initial unlocks through actual deterministic flight transitions. The Codex uses the latest available 50 flights for encounter chronology and the persistent rollup for an entity's personal best ranked score. The profile includes all resolved flagship questions in category correctness, including passes and timeouts. It only includes correct, ranked answers in the rarity mean. A category needs at least ten resolved rounds and 75% correctness to display a local-strength label. Recent performance shows the last five flights with mode-specific score labels. These are personal records, with no population comparison.

## Local storage, sound and motion

Player schema 3 adds selected vessel, persisted sound preference and career records in the current IndexedDB store. Archived expeditions remain score- and content-pinned. The visible log retains 50 flights. As older flights leave that log, their completion aggregates roll forward exactly once. Older schema-2 saves backfill from completed history still on the device, using the recorded order of final round resolution. The first run defaults to Pathfinder and muted audio. Each new flight pins the selected ship so a mid-flight selection change applies to future flights. It is included in the existing export and reset. The save-time revision guard and concurrent-tab behavior continue to apply. [Persistence decision](decisions/0005-voyager.md)

The synthesized launch, submission, correct, rare, Quasar, flight completion and patch cues use one Web Audio context per active app. Effects are opt-in, created or resumed on an interaction and closed on disable. Motion uses 160 ms result entry and 330 ms propulsion, Quasar and patch accents. The device's motion setting and the saved preference both remove the animation. The result is announced through a live status region and the next-round control stays active. [Web Audio activation behavior](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)

## Content and gameplay balance

The pinned content-4 checksum and all four content registries remain intact. The flagship/Observatory split is 258/357 across 12 categories. Earlier independent factual review and genuine first-answer calibration remain open.

The flagship inventory already labels 245 of 258 questions intermediate, 12 general and one expert. The 1,000-flight STELLAR NURSERY benchmark sampled 6,569 intermediate, 395 general and 36 expert rounds out of 7,000. The runtime sampled a slightly smaller intermediate share than the inventory while requiring varied subjects, which points to the underlying heuristic distribution. There is no human difficulty evidence to justify relabelling. The existing fixed scoring, eligibility and composition rules remain in use. [Prior runtime simulation](measurements/nursery-simulation.json) · [Volunteer review and calibration](review/nursery-playtest.md)

## Production evidence

| Screen | Desktop before → after | Mobile before → after |
| --- | --- | --- |
| Launch Control | [Before](screenshots/v030/before/desktop-launch.png) · [After](screenshots/v030/after/desktop-launch.png) | [Before](screenshots/v030/before/mobile-launch.png) · [After](screenshots/v030/after/mobile-launch.png) |
| Briefing | [Before](screenshots/v030/before/desktop-briefing.png) · [After](screenshots/v030/after/desktop-briefing.png) | [Before](screenshots/v030/before/mobile-briefing.png) · [After](screenshots/v030/after/mobile-briefing.png) |
| Observatory | [Before](screenshots/v030/before/desktop-observatory.png) · [After](screenshots/v030/after/desktop-observatory.png) | [Before](screenshots/v030/before/mobile-observatory.png) · [After](screenshots/v030/after/mobile-observatory.png) |
| Active gameplay | [Before](screenshots/v030/before/desktop-gameplay.png) · [After](screenshots/v030/after/desktop-gameplay.png) | [Before](screenshots/v030/before/mobile-gameplay.png) · [After](screenshots/v030/after/mobile-gameplay.png) |
| Common reveal | [Before](screenshots/v030/before/desktop-common.png) · [After](screenshots/v030/after/desktop-common.png) | [Before](screenshots/v030/before/mobile-common.png) · [After](screenshots/v030/after/mobile-common.png) |
| Legendary reveal | [Before](screenshots/v030/before/desktop-legendary.png) · [After](screenshots/v030/after/desktop-legendary.png) | [Before](screenshots/v030/before/mobile-legendary.png) · [After](screenshots/v030/after/mobile-legendary.png) |
| Quasar reveal | [Before](screenshots/v030/before/desktop-quasar.png) · [After](screenshots/v030/after/desktop-quasar.png) | [Before](screenshots/v030/before/mobile-quasar.png) · [After](screenshots/v030/after/mobile-quasar.png) |
| Incorrect reveal | [Before](screenshots/v030/before/desktop-incorrect.png) · [After](screenshots/v030/after/desktop-incorrect.png) | [Before](screenshots/v030/before/mobile-incorrect.png) · [After](screenshots/v030/after/mobile-incorrect.png) |
| Expedition report | [Before](screenshots/v030/before/desktop-report.png) · [After](screenshots/v030/after/desktop-report.png) | [Before](screenshots/v030/before/mobile-report.png) · [After](screenshots/v030/after/mobile-report.png) |
| Star Atlas | [Before](screenshots/v030/before/desktop-atlas.png) · [After](screenshots/v030/after/desktop-atlas.png) | [Before](screenshots/v030/before/mobile-atlas.png) · [After](screenshots/v030/after/mobile-atlas.png) |
| Discovery Codex | [Before](screenshots/v030/before/desktop-codex.png) · [After](screenshots/v030/after/desktop-codex.png) | [Before](screenshots/v030/before/mobile-codex.png) · [After](screenshots/v030/after/mobile-codex.png) |
| Entity detail | [Desktop](screenshots/v030/after/desktop-entity.png) | [Mobile](screenshots/v030/after/mobile-entity.png) |
| Spacecraft hangar | [Desktop](screenshots/v030/after/desktop-hangar.png) | [Mobile](screenshots/v030/after/mobile-hangar.png) |
| Mission patch unlock | [Desktop](screenshots/v030/after/desktop-achievement.png) | [Mobile](screenshots/v030/after/mobile-achievement.png) |
| Knowledge profile | [Desktop](screenshots/v030/after/desktop-profile.png) | [Mobile](screenshots/v030/after/mobile-profile.png) |
| Flight Log | [Before](screenshots/v030/before/desktop-history.png) · [After](screenshots/v030/after/desktop-history.png) | [Before](screenshots/v030/before/mobile-history.png) · [After](screenshots/v030/after/mobile-history.png) |
| Settings | [Before](screenshots/v030/before/desktop-settings.png) · [After](screenshots/v030/after/desktop-settings.png) | [Before](screenshots/v030/before/mobile-settings.png) · [After](screenshots/v030/after/mobile-settings.png) |
| Data and sources | [Before](screenshots/v030/before/desktop-attribution.png) · [After](screenshots/v030/after/desktop-attribution.png) | [Before](screenshots/v030/before/mobile-attribution.png) · [After](screenshots/v030/after/mobile-attribution.png) |

The [desktop gameplay recording](screenshots/v030/after/desktop-flight.webm) follows an actual playthrough through the redesigned screens. It shows the game with its default muted preference.

## Automated verification and accessibility

The release suite contains 168 automated cases. It includes 84 TypeScript unit and integration cases, 31 Python pipeline cases, 51 Chromium browser cases across desktop and two mobile sizes, and one browser smoke case each in desktop Firefox and mobile WebKit. The suite retains coverage from the prior 150 cases. Type checking, lint, Python formatting, the dependency audit, static export and byte-for-byte regeneration of the tracked content and editorial review artifacts also passed. Browser smoke cases run against the production export.

The browser suites exercise keyboard launch and submission, focus on the active input and focus return from the Codex, mobile typing in a simulated 320 × 438 viewport, and motion and sound preferences across reload. They check automated WCAG rules on Launch Control, gameplay, the atlas, hangar, entity details and profile. The reports, progress bar, answer status and interactive controls expose accessible text. The rarity colors are paired with a tier name and marker. Firefox and WebKit also exercise saved discoveries and profile navigation.

Physical devices and keyboards, Safari on Apple hardware, assistive-technology walkthroughs, human listening tests, Lighthouse and field performance remain unverified. Independent factual review and human playtesting remain open. No observations were added to the playtest record. A later public release requires separate authorization and verification.

## Mobile performance

The harness ran each production export three times per condition in a fresh Chromium 159 Pixel 7 context with the cache disabled. The throttled condition used 4× CPU slowdown, 120 ms latency, 5 Mb/s down and 1.5 Mb/s up. The localhost preview served assets without HTTP compression. Medians compare the original STELLAR NURSERY export with VOYAGER. [Raw results and environment](measurements/v030-mobile-performance.json)

| Metric | Before | VOYAGER | Before, throttled | VOYAGER, throttled |
| --- | ---: | ---: | ---: | ---: |
| Largest Contentful Paint | 212 ms | 68 ms | 12.30 s | 748 ms |
| Cumulative Layout Shift | 0 | 0 | 0.101 | 0 |
| Launch button enabled | 235 ms | 266 ms | 12.72 s | 12.83 s |
| Content registry initialization | 68 ms | 72 ms | 260 ms | 263 ms |
| Longest observed interaction per run | 48 ms | 56 ms | 80 ms | 80 ms |
| Reveal frame interval, run p95 | 16.8 ms | 16.7 ms | 16.7 ms | 16.7 ms |
| Sampled JS heap after reveal | 34.7 MB | 32.3 MB | 34.7 MB | 34.9 MB |
| Resource transfer through first reveal | 7.12 MB | 7.18 MB | 7.12 MB | 7.18 MB |

All emitted Next JavaScript totals 7.23 MB raw and 723 kB gzip, compared with 7.20 MB and 714 kB before. CSS totals 50.9 kB raw and 11.6 kB gzip, compared with 24.8 kB and 5.9 kB before. The byte totals use decimal units and gzip sizes are measured on individual files. Interaction durations come from Chrome Event Timing for this playthrough. Reveal sampling captures 32 frame intervals around a Quasar submission.

The pre-rendered Launch Control meets the 2.5-second LCP and 0.1 CLS targets in this setup. Cold launch readiness remains slow on the throttled connection because the existing eager content registry loads the current and archival bundles. Cold launch readiness and production payload delivery remain open for release validation.
