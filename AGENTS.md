# OUTLIER engineering rules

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
- No external publishing, payments or messages without explicit user authorization. The initial request authorizes a public GitHub repository and pushes for this delivery.
