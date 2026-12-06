# QUASARITY engineering rules

Read docs/product/specification.md and docs/architecture/overview.md before changing product behavior.

- Keep validation, scoring, seeded selection and state transitions independent of React.
- Every factual answer needs a versioned source, a reviewed answer set and explicit aliases. Never guess missing facts, invent player statistics or use an LLM as factual authority.
- All initial rarity is an editorial estimate; preserve scoring/content versions with saved missions. Browser scores are unverified.
- Seven rounds, at most 700 points; a round resolves once. Guard timestamps, stale events, repeated submits and restored sessions.
- Unlimited free play, no accounts, trackers, paid APIs, quotas or artificial energy. Personal data stays on device.
- Use semantic controls, keyboard navigation, visible focus, reduced motion and an untimed option. Never expose nonfunctional game modes.
- Add meaningful tests for domain changes. Run npm run check, npm run test:e2e and production build for gameplay changes. Run Python validation for content changes.
- Inspect actual desktop/mobile screenshots after visual changes. Record limitations honestly; do not claim a release audit or performance targets without measurement.
- Commit coherent changes with meaningful messages. Do not rewrite Git history or remove tests to hide failures.
- No external publishing, payments or messages without explicit user authorization. The user authorized renaming the existing repository and workspace folder. External publication still requires authorization for the milestone.

## Knowledge engine rules (Directive 002)

- Network acquisition is explicit (`python3 -m tools.knowledge.acquire <source>`). Normal build/test/compile must remain offline and verify locked checksums and license notices.
- Do not alter released `content-1`. Future released content bundles are immutable: bump content/template/rules versions and retain prior registries before changing facts, aliases, scoring or interpretation.
- Canonical source IDs must be stable. Keep question-specific aliases/priors separate from entity identity. Never silently merge homonyms.
- Use predicate-based templates, declared source universes and fail-closed attributes. Reject near/exact answer-set duplicates; report rejected candidates and coverage gaps. Counts refer to accepted substantive questions, not paraphrases or registered-but-unused templates.
- Automatic validation does not constitute independent factual acceptance. Keep the review package's pending human status until explicitly accepted by a human reviewer.
- Preserve content-pinned mission history, deadlines, validation versions and historical score interpretation. Schema migration must retain original discovery records.
- Missing rarity priors remain neutral and are shown as Unranked. Do not invent response frequencies or replace editorial-1 without evidence and a new scoring snapshot.
- Run Python adapter/compiler tests, domain invariants, data-build drift checks, production export and browser migration/ambiguity tests after knowledge changes. Keep performance/simulation measurements labelled with their actual conditions.
- Directive 002 requests a local delivery. Do not publish or deploy this new milestone without CTO authorization for that publication.

## SUPERNOVA

- Preserve the established IndexedDB origin, database name, store, schema, internal import contracts and archived registries. New content versions must preserve old mission deadlines, scores and validation.
- Keep unranked questions out of the flagship, including sampler fallback. Each flagship question needs documented question-specific salience, complete priors and multiple rank levels. Observatory is the untimed practice pool.
- Run the SUPERNOVA compiler check and exercise both modes in the production export. Label editorial estimates and synthetic simulation separately from playtester feedback.

## STELLAR NURSERY

- Keep familiarity acquisition opt-in, identifiable and cacheable. Pin the observed window and mappings, retain missing observations as missing and keep raw traffic out of player UI.
- Preserve all archived bundles and apply named contextual anchors before promoting a recovered prompt. Playtest export and aggregation stay local and separate first answers from strategic responses.
