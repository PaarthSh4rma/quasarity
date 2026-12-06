# Architecture

A browser-first modular monolith: Next.js App Router statically exports a client application. No account or backend is required. TypeScript domain packages have no React dependencies. Python validates and deterministically builds authored content; it does not call a model or download unlicensed datasets.

## Boundaries

- knowledge-schema: runtime contracts for questions and canonical entities.
- answer-validator: normalization, canonical/alias lookup, ambiguity, conservative fuzzy matching.
- scoring-engine: frozen estimated rarity model, tiers and fictional propulsion.
- question-engine: seeded deterministic selection, category diversity and exposure avoidance.
- game-engine: immutable state transitions, timed/untimed rounds and single resolution.
- apps/web: presentation, IndexedDB persistence, migration and recovery.
- data: authored fact sets and manifest, source references and generated content.

React handles user intent and rendering. The engine handles state and accepts explicit timestamps. A deadline survives refresh; backgrounding does not pause timed play. An expired active round resolves as a timeout on resume. Only a current round token may submit. Reveal requires an explicit next action, avoiding animation delays.

IndexedDB stores one validated versioned player snapshot. Gameplay waits for persistence before starting the next round, so a refresh cannot revive an already-resolved round. Storage failure is surfaced with a memory-only recovery path. Multi-tab changes trigger a safe refresh prompt. Local state is untrusted; it is never a leaderboard source.

Deployment is a static export. PWA installation and robust offline update management are deferred to Milestone 4; no offline guarantee is made in Milestone 1.
