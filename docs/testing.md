# Verification — V0.2 IGNITION

Baseline: the unchanged V0.1 export passed 21 TypeScript tests, five Python tests and 21 Chromium cases before implementation. All meaningful existing tests remain; alias cases now explicitly test declared ambiguity and null priors are tested separately from known-rank monotonicity. Full-expedition browser expectations use actual per-round totals because the expanded corpus contains honest neutral priors. The original seven-round 700-point legacy case remains an explicit regression.

```sh
npm ci
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
npm run check
.venv/bin/python -m pytest tools
.venv/bin/black --check tools/knowledge
npm run data:build
git diff --exit-code data/generated data/manifests docs/review/ignition-sample.md
npm run build
npx playwright install chromium
npm run test:e2e
```

The TypeScript suite covers every canonical answer/explicit alias, declared ambiguity, a 32-case adversarial corpus, the known-invalid-entity guard, 500 arbitrary rarity-prior invariant trials, seeded constrained composition/exhaustion, content pinning, historical maximum/scoring/validation, unchanged ambiguity deadlines, reveal explanations, persistence migration and recent-order retention.

Python tests cover source checksums/licenses, the original fixture byte hash, canonical ID stability, malformed/incomplete source records, unresolved relationships, atomic-number coverage, exact integer facts, predicate composition/missing attributes, deterministic builds, target counts, complete compiled answer coverage, unknown parameters/provenance, alias collisions, duplicates/rejections and stratified review coverage.

Browser verification covers the original full play/replay/recovery/export/reset/loaded-offline suite plus content-1 migration/resume/history/Codex, domain ambiguity clarification and licensed data downloads. Deterministic generated chemistry/mathematics examples exercise the real answer explanations and responsive screenshots. Axe scans cover the exercised launch, game, report, Codex and settings states, not every possible generated prompt or full WCAG compliance.

Tests run against the production static export with actual generated CSP/security headers at 127.0.0.1:4177. No development server or unrelated process is reused. Viewports: desktop 1280×720; Pixel 7 emulation 412×839; small mobile 320×720. V0.2 screenshots have a `v02-` prefix so original evidence remains unchanged. Mobile emulation is not Safari or real-device testing.

CI runs dependency audit, lint/types/domain tests, Python tests/format, deterministic content/review drift checks, production export and Chromium cases on Node 24/Python 3.11. No new remote CI run is claimed for an unpublished local branch. Local results and actual timings are recorded in docs/delivery-v02.md and docs/measurements/.

## SUPERNOVA verification

Run `npm run data:build` and verify there is no drift in the generated content and review worksheets. The browser suite checks the QUASARITY identity and icon, both current modes and archive storage. Use `TSX_TSCONFIG_PATH=apps/web/tsconfig.json node --import tsx tools/knowledge/supernova-simulate.ts` for the 1,000-flight deterministic benchmark.

## STELLAR NURSERY

Run `npm run check`, `python3 -m pytest tools`, `black --check tools/knowledge`, `npm run data:build`, `npm run build`, and `npm run test:e2e`. The new cases check Wikimedia cache replay, identity mapping, sparse observations, contextual anchors, pack gates, the content-3 save boundary, production feedback export and pre-reveal calibration.

Reproduce the sequential sampler benchmark with `TSX_TSCONFIG_PATH=apps/web/tsconfig.json node --import tsx tools/knowledge/nursery-simulate.ts`. Follow the separate [human review protocol](review/nursery-playtest.md) for voluntary observations.

## VOYAGER

Run the existing offline validation/build pipeline and `npm run test:e2e`. `QUASARITY_CROSS_BROWSERS=1 npm run test:e2e` adds the local Firefox desktop and mobile WebKit walkthroughs once the matching Playwright browsers are installed. The shortened 320 × 438 viewport test checks the answer input and focus during a simulated keyboard resize.

The two-version screenshots use `node tools/qa/voyager-capture.mjs before|after` against the corresponding production export. Serve baseline and current production exports in isolation on ports 4187 and 4189 and run `node tools/qa/voyager-performance.mjs /path/to/baseline-export` to repeat the mobile comparison.

## HORIZON

Use `npm run build` before browser verification. Run `QUASARITY_CROSS_BROWSERS=1 npm run test:e2e` for Chromium desktop and mobile plus Firefox and mobile WebKit. The optional projects include Daily rollover, Wormhole reproduction, safe backup replacement and offline reopen. The interrupted-update fixture serves the static export on an isolated localhost origin and corrupts its candidate content bytes before testing recovery. It also verifies open-tab and active-flight protections.

Run `node tools/qa/horizon-capture.mjs` against the current static export for the desktop and mobile production evidence. The capture script starts its own loopback fixture. The performance script takes a frozen VOYAGER export directory. Start the VOYAGER and HORIZON production previews on ports 4187 and 4189, then again on ports 4191 and 4193 with `--gzip`. Run `node tools/qa/horizon-performance.mjs /path/to/voyager/out` when the previews are ready. The report includes Resource Timing rows and JSON configuration for each cold sample. Avoid running other browser suites during measurement.
