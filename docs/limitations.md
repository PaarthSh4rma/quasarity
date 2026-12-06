# Known limitations and release status

This is the Milestone 0/1 foundation, not a V1 release audit.

- Ten distinct questions across seven categories. The V1 target needs 290 more questions and at least one additional category. Replays are unlimited; the unique fact bank is finite. Only three categories have alternate questions in this slice.
- Explicit authored answer sets, a reproducible content builder and structural validation are implemented. Bulk ingestion, general procedural question templates, broad temporal/near-duplicate quality checks and independent human editorial review remain Milestone 2 work.
- All rarity uses a frozen editorial salience prior. No empirical player frequency is claimed. Cross-question comparability is approximate, especially for small sets. Validator confidence is a rule label, not a calibrated probability.
- Timed Free Exploration and untimed practice are complete. Daily challenges and shared seeded challenge links are not exposed. Deterministic seeded selection exists at the engine boundary only.
- Atlas, Codex and a 50-flight history are useful foundations. Achievements, ships, relational discoveries and category mastery are not implemented.
- IndexedDB saves resolved rounds, not unsent draft answers. The v0 migration preserves old timing preferences only. Future content/schema versions require explicit new migration logic; incompatible saves are preserved behind a recovery screen.
- Loaded gameplay works with the network disconnected. Offline startup, PWA installation, application update management, data import and cloud sync are not implemented. Exports are readable JSON, not yet an import/restore facility.
- No audio, multiplayer, accounts, remote leaderboard or anti-cheat service. Local scores are editable and unverified.
- Automated Chromium checks and axe scans cover the exercised states. Real Safari, WebKit, assistive-technology and manual keyboard-only playthrough audits remain open. No blanket WCAG compliance claim is made.
- Lighthouse/mobile throttling and Core Web Vitals targets have not been measured. No 90+ score, LCP or CLS claim is made.
- Deployment files are ready for compatible static hosts. Public GitHub source publication does not mean a hosted game has been deployed.

No known failing behavior is intentionally hidden behind a functional-looking control. Report any further gameplay issue with the content and scoring snapshot shown in Settings.
