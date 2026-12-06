# Directive 002 baseline and audit

Read before implementation: AGENTS.md, founding mandate, ADRs 0001/0002, architecture, delivery and limitations; all five domain package public contracts, curated/generated content and IndexedDB storage.

Unmodified baseline on 2026-12-06: npm run check passed ESLint, TypeScript, 21 Vitest tests and ten-question validation; pytest passed five tests; production static export passed. Unmodified production browser baseline also passed: 21 cases in 18.0 seconds.

## Contract limitations

- Canonical IDs are currently question-local array positions. Cross-template entities need stable source IDs; old IDs must remain interpretable.
- Question objects embed repeated answer facts and expose only free-form difficulty. No template/predicate/provenance contracts exist.
- Compiler currently copies ten authored sets; no adapters, semantic deduplication or fail-closed eligibility gates.
- Content and mission schemas hard-code content-1. Storage rejects unknown question IDs. Preserve content-1 byte-for-byte and resolve every historical mission against its own retained bundle; never reinterpret an interrupted mission against current questions.
- Sampler shuffles, prioritizes a set of exposures, and chooses seven categories. No recency window, overlap, template or difficulty contract.
- Rarity v1 normalizes rank levels to 20–100, with missing/tied fallback 60. Small sets force extrema; the priors are subjective. A revised numerical model needs demonstrable evidence, not cosmetic change.
- Validator fuzzy matching sees only eligible answers. A known but invalid entity one edit from an eligible name can be credited; a global/contextual identity guard is needed without changing historical scoring.
- Ambiguity preserves the active round/deadline and awards zero. UI retries against the same deadline; expiry must still win any retry.

## Ten-set factual review

Terrestrial planets (4), giant planets (4), SI base-unit names (7), Platonic solids (5), primes below 20 (8), safe HTTP methods (4), JSON value types (6), living rhino species (5), Brontë novelists (3), EEC founders (6): no factual set defect found in the existing referenced predicates. Preserve all ten as regression fixtures. EEC wording refers to the 1957 founding treaties (entry into force 1958); modern Germany is explicitly accepted alongside West Germany. Brontë excludes sisters who did not publish novels. SI intentionally accepts unit names rather than symbols. Exact published snapshot is retained; this audit is not independent human factual acceptance.

## Implementation direction

Reusable Python adapters and composable predicate/template compiler; checked-in checksum-pinned permitted snapshots; offline-only normal build; stable normalized entities; versioned bundles with manifests and rejection reports. New content is automatically validated and awaits independent human acceptance. Keep original game and visual system.
