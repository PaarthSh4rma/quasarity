> Current local milestone: [V0.2 IGNITION delivery](delivery-v02.md). The original record below remains historical evidence.

# Delivery record — Milestones 0 and 1

Date: 2026-12-06. Status: implemented and tested gameplay foundation; not the complete V1 product or a release audit.

## Delivered

- Permanent engineering rules, full founding specification, architecture, two decision records, design tokens, source manifest, roadmap, testing, security and deployment instructions.
- An original responsive Launch Control and seven-round browser expedition, with 25-second rounds or untimed practice. Launch → Begin is two meaningful actions.
- Ten distinct reviewed questions across seven fields, complete answer sets, canonical IDs, explicit aliases, fact descriptions, review dates and source links. A deterministic Python build validates local reviewed input without fetching or generating factual claims.
- Unicode/diacritic normalization, canonical and alias matching, conservative long-name spelling correction and structured ambiguity. No substring acceptance or model-based factual authority.
- Versioned estimated rarity, defined sparse/equal-prior fallbacks, six tiers, 100-point round cap, 700-point mission cap and a fictional flight path.
- Explicit mission transitions, deadline-based timeouts, duplicate/stale event protection, passing, answer reveals, alternative valid answers, a final report and spoiler-free sharing.
- Versioned IndexedDB progress, refresh/resume, corruption recovery, memory-only fallback, concurrent-tab protection, readable export and confirmed reset. Preferences acknowledge input immediately while gameplay commits wait for persistence.
- Basic persistent atlas, searchable/filterable Discovery Codex and last-50 mission history. No fake statistics, accounts, paid APIs or trackers.
- Strict TypeScript, lint, domain/persistence tests, browser tests, Python tests, a static build and GitHub Actions quality workflow.
- Generated production CSP with actual inline-script hashes, no eval permission, same-origin scripts and standard privacy/security headers. Browser tests exercise these headers.

## Architecture and files

The application is a static Next.js/React client over framework-independent TypeScript domain packages. Native CSS and SVG cover the visual system; Tailwind/Motion are deferred to avoid unnecessary machinery. Native IndexedDB keeps progress local. See [architecture](architecture/overview.md) and [decisions](decisions).

Primary paths: apps/web/app (routes/styles), apps/web/components (Launch Control, mission console, report and collection/settings views), apps/web/lib (validated persistence), packages/{answer-validator,scoring-engine,question-engine,game-engine,knowledge-schema}, data/{curated,generated,manifests,sources}, tools/{ingestion,validation,security}, tests/e2e and .github/workflows/ci.yml.

Next.js 16.5.0 peer requirements were checked against Node >=20.9 and React 19. React 19.3.1 and Zod 4.6.7 are installed. Development validation ran on Node 26.8.2, npm 11.19.1, Python 3.11.0 and macOS ARM64. CI targets Node 24 LTS/Python 3.11; the cloud result is separate from local verification.

## Commands executed and final results

| Command | Result |
| --- | --- |
| npm install / npm install --save-exact zod@4.6.7 react@19.3.1 react-dom@19.3.1 | Lockfile created; Zod advisory fixed |
| npm audit --json | Initially found vulnerable Zod; patched installation reports zero vulnerabilities |
| npm run check | PASS: ESLint, strict TypeScript, 21 Vitest tests and 10-question structural validation |
| .venv/bin/python -m pytest tools | PASS: 5 tests |
| npm run data:build | PASS: reproducible reviewed content build |
| git diff --exit-code data/generated | PASS: no content drift |
| npm run build | PASS: static export, generated headers with 9 script hashes |
| npx playwright install chromium | Installed Chromium test runtime |
| npm run test:e2e | PASS: 21 browser cases across three viewport projects, final run 16.0s |
| npx prettier --write apps packages tests ... | Source formatted consistently |

The browser cases include full seven-round 700/700 playthroughs, incorrect answers, passes, timer expiration, reload and resume, loaded-offline answers, result sharing, replay, Codex, export, confirmed reset, corrupt-storage recovery and concurrent tabs. Axe scans passed on the exercised launch, game, report, Codex and settings states. Initial browser verification identified an asynchronous checkbox rollback and a clipped skip-link presentation; both were corrected before the final pass.

## Rendered evidence

Actual screenshots were captured at Chromium desktop 1280×720, Pixel 7 emulation 412×839 and 320×720. Desktop/mobile launch, gameplay, reveal and report images are retained under screenshots/. Inspected desktop launch/game/report, small-mobile launch/gameplay and mobile answer-reveal images for overflow, typography, spacing and focus states. Automated launch overflow assertions passed at all three widths.

- [Desktop Launch Control](screenshots/desktop-chromium-launch.png)
- [Desktop gameplay](screenshots/desktop-chromium-gameplay.png)
- [Desktop report](screenshots/desktop-chromium-report.png)
- [Mobile Launch Control](screenshots/mobile-chromium-launch.png)
- [320px gameplay](screenshots/small-mobile-gameplay.png)
- [320px report](screenshots/small-mobile-report.png)

Screenshots represent actual automated play, not mockups. No real Safari, assistive-technology audit or representative mobile performance measurement has been completed. Lighthouse/LCP/CLS targets remain unmeasured.

## Content, security and remaining work

[Source attribution](../data/sources/README.md) links NASA, BIPM, MathWorld, IETF, WWF, the Brontë Parsonage Museum and EU sources. Independently authored facts were checked against those references; source prose/images are not bundled. The prime predicate is also checked computationally. An independent human content review remains prudent before V1.

Known shortfall: 290 questions and one category below the release target. Editorial rarity is not empirically calibrated. Full ingestion/templates, daily/seeded link modes, PWA/offline startup, data import, audio, achievements, broader browser/accessibility testing and release performance/security audits remain work for later milestones. See [limitations](limitations.md) and [roadmap](product/roadmap.md).

All local scores and content are inspectable/editable in the browser; no anti-cheat claim is made. No credentials, cloud service, analytics or paid infrastructure are required. Public GitHub source publication is not a hosted application deployment.

## Exact local run commands

```sh
npm ci
npm run dev
# http://localhost:3000
# If occupied: npm run dev -- --port 3100
```

Or preview the tested production export:

```sh
npm run build
npm run preview
# http://127.0.0.1:4177
```
