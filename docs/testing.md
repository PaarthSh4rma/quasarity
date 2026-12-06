# Testing

Use Node 24 LTS and Python 3.11+. Registry peer requirements were checked for Next.js 16.5.0 and React 19; the lockfile pins the installed tree. React 19.3.1 and patched Zod 4.6.7 are installed.

```sh
npm ci
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
.venv/bin/python -m pytest tools
npm run data:build
git diff --exit-code data/generated
```

`check` runs ESLint, strict TypeScript, Vitest and Python structural/content validation. `build` statically exports the app and generates host headers with hashes for the actual inline Next.js scripts. The browser suite serves that exact output with those headers at 127.0.0.1:4177, failing on port conflicts instead of testing another app. No development server is reused.

Domain checks cover aliases, diacritics, short-answer restrictions, contextual rejection, substring traps, ambiguity, score bounds/monotonicity/fallbacks, deterministic generation over 200 seeds, PRNG bounds, seven-round completion, duplicate and stale events, the timeout/submit boundary, snapshot corruption and persistence migration. The Python suite rejects duplicate IDs/prompts, missing sources, alias collisions and invalid computed prime sets.

Browser checks cover the whole expedition, correct/incorrect answers, passing, deadline expiration, reveal refresh, active-session restoration, limited loaded-offline play, report sharing, Codex search, history, unlimited replay, data export, confirmed reset, corrupt-storage recovery, concurrent tabs, focus and responsive overflow. Axe runs on launch control, gameplay, report, Codex and settings with WCAG 2/2.1/2.2 A/AA tags. Automated scans are not a full accessibility audit. Ambiguity is exercised by domain fixtures because the authored bank deliberately avoids colliding aliases.

Projects: Chromium desktop 1280×720, Pixel 7 emulation 412×839 and a 320×720 viewport. Full-page screenshots are written to docs/screenshots. Mobile emulation is not real device or Safari testing. Run the suite after visual changes and inspect the resulting images.

CI runs the same checks, Python tests, content-build drift detection, build and Chromium suite on Node 24/Python 3.11. Browser traces are retained on failure.
