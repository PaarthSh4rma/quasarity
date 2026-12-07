# QUASARITY V0.4 HORIZON delivery

HORIZON adds pinned Daily Expeditions and Wormholes, an installable offline app and validated local backups. The same 615 questions include 258 flagship prompts and 357 Observatory prompts. All four historical banks, original scores, career unlocks and local calibration remain available. The milestone is internal. V1.0 Odyssey — Founders’ Edition is designated as the first external human playtesting release.

## Challenges

Official Daily IDs have the form `daily-1:YYYY-MM-DD`. The first official date is 2026-12-07. Each date derives seven distinct ordered flagship prompts from a fixed seed, composition-4, content-4, knowledge-4 and editorial-1. The response window is 25 seconds. Local time zones do not alter the UTC day. A started flight retains its exact order and day after rollover. The launcher and archive use the device’s clock, with the limitation shown when selecting a day. A content update must append a schedule segment and keep the original composer available.

All available dates are navigable in chronological windows and replayable. Each date stores its first completed score, best score, number of completions and discoveries associated with its first and best outcomes. The first completion contributes to flagship career progression. Replays can add discoveries and update the day’s best while preserving the first record.

Wormhole format 1 stores the original ordered IDs and pins in a size-bounded canonical fragment. It can reproduce supported historical flagship flights. The displayed reference is an unverified, self-reported score and correct count. Players can compare and replay challenges. Wormhole flights can add discoveries while leaving career propulsion unchanged. The text shared from a report includes the score, correct count, waypoint, contextual rarity distribution and challenge link. A native share uses the browser’s confirmation. Denied or unavailable sharing falls back to the clipboard or selectable text.

## Local installation and updates

Offline preparation installs the current application and current content into an integrity-checked release cache. The worker verifies every essential file before declaring preparation ready. After that, closing and reopening the app while offline preserves launch, Daily, Free Exploration, Observatory and IndexedDB state. A missing historical pack requires reconnecting or having loaded that pack after offline preparation. Historical packs use a separate cache and survive application releases.

Supported browser install menus and home-screen guidance are shown in Settings. When a new worker has fully installed, it waits while the current application is in use. The update control requires one open app window and no active saved flight. The previous application cache is retained. An interrupted or inconsistent download remains inactive. If the current cache is evicted, Settings checks for it and offers preparation again when online. Serving a previous compatible export as a new release is the rollback path. [Architecture decision](decisions/0006-horizon.md)

## Local data and security

Settings can export and import schema 0–4 JSON backups. Import bounds the file at 5 MiB, validates content references, mission state and scores, daily outcomes, career totals, authorizing award records, spacecraft and settings. The preview presents the file name, history, discoveries, Daily totals, best score, ship and active-flight state before a separate replacement action. The revision guard and single IndexedDB write avoid overwriting a concurrent save. An invalid import leaves the current state untouched. Local archives are not competitive evidence. Independently verifying a historical aggregate from rounds that were already trimmed is outside this format’s capabilities.

The static export retains the hashed CSP and existing security headers. Worker and manifest policy explicitly restrict resources to the same origin. Offline caching admits same-origin GETs for recognized application paths or pinned historical data. Share fragments carry no answer text and stay out of the HTTP request. The app uses no transmission of backups, analytics, credentials or external renderer.

## Production captures

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Updated Launch Control | [Desktop](screenshots/v040/desktop-launch-control.png) | [Mobile](screenshots/v040/mobile-launch-control.png) |
| Daily briefing | [Desktop](screenshots/v040/desktop-daily-briefing.png) | [Mobile](screenshots/v040/mobile-daily-briefing.png) |
| Completed Daily | [Desktop](screenshots/v040/desktop-daily-report.png) | [Mobile](screenshots/v040/mobile-daily-report.png) |
| Daily archive | [Desktop](screenshots/v040/desktop-daily-archive.png) | [Mobile](screenshots/v040/mobile-daily-archive.png) |
| Wormhole result | [Desktop](screenshots/v040/desktop-wormhole-result.png) | [Mobile](screenshots/v040/mobile-wormhole-result.png) |
| Received Wormhole | [Desktop](screenshots/v040/desktop-received-wormhole.png) | [Mobile](screenshots/v040/mobile-received-wormhole.png) |
| Offline ready | [Desktop](screenshots/v040/desktop-offline-ready.png) | [Mobile](screenshots/v040/mobile-offline-ready.png) |
| Offline after reopening | [Desktop](screenshots/v040/desktop-offline-reopen.png) | [Mobile](screenshots/v040/mobile-offline-reopen.png) |
| Available update during flight | [Desktop](screenshots/v040/desktop-update-waiting.png) | [Mobile](screenshots/v040/mobile-update-waiting.png) |
| Data import preview | [Desktop](screenshots/v040/desktop-import-preview.png) | [Mobile](screenshots/v040/mobile-import-preview.png) |
| Historical expedition report | [Desktop](screenshots/v040/desktop-historical-report.png) | [Mobile](screenshots/v040/mobile-historical-report.png) |

Desktop is Chromium at 1440 × 1000. Mobile is Chromium’s Pixel 7 profile. The Daily date is set in the test context. The update fixture serves a second worker release locally and the historical report uses an original content-1 save. The capture script uses the actual gameplay and persistence paths.

## Mobile performance

The harness paired the VOYAGER `b5b2b6e` production export with HORIZON. It ran three cold navigations per configuration on the same arm64 macOS host in Chromium 159 with Pixel 7 emulation, disabled cache, 4× CPU slowdown, 120 ms added latency, 5 Mb/s download and 1.5 Mb/s upload. The raw preview served HTTP bodies without transport compression. The gzip preview compressed text assets at the HTTP layer. Both served the precompressed binary question pack unchanged. The timing harness records navigation and resources through the first answer reveal and includes request-by-request waterfalls. [Measurements and waterfalls](measurements/v040-mobile-performance.json)

| Cold median | VOYAGER raw | HORIZON raw | VOYAGER gzip | HORIZON gzip |
| --- | ---: | ---: | ---: | ---: |
| Launch button enabled | 13.17 s | 2.66 s | 2.44 s | 1.80 s |
| First question shown after launch and begin | 13.62 s | 3.00 s | 2.69 s | 2.03 s |
| Largest Contentful Paint | 1.25 s | 836 ms | 488 ms | 508 ms |
| Cumulative Layout Shift | 0 | 0 | 0 | 0 |
| Bytes transferred through reveal | 7.19 MB | 1.02 MB | 704 kB | 476 kB |
| Registry build | 321 ms | 179 ms | 278 ms | 163 ms |
| Longest interaction observed per run | 176 ms | 144 ms | 104 ms | 80 ms |
| Reveal frame interval, run p95 | 16.8 ms | 16.8 ms | 16.8 ms | 16.7 ms |
| Sampled JS heap after reveal | 35.2 MB | 16.1 MB | 34.9 MB | 16.1 MB |

VOYAGER delivered two history-bank JavaScript chunks of 1.54 and 1.70 MB and a 3.19 MB current-bank chunk before gameplay. HORIZON removes all three from startup. The SHA-256-pinned current payload is 247 kB and registers from the preloaded request. A fresh player no longer requests any historical data. An upgraded save requests an 8 kB historical statistics index when needed. The full 25 kB, 1.54 MB and 1.70 MB original historical JSON files remain available, with smaller packed equivalents and no normal-startup request. The exact original content checksum and production licensed downloads are preserved.

Emitted Next.js JavaScript totals 813 kB raw and 249 kB gzip, versus 7.23 MB and 723 kB in VOYAGER. The emitted app CSS is 51.7 kB raw and 11.8 kB gzip. The browser measurements include the relevant route’s requests, whereas the emitted figures include all chunks and styles in the static output.

The release meets the launch-readiness, LCP and CLS targets in both configurations. Transfer falls 85.8% on the comparable raw baseline and 32.4% on gzip. The gzip result remains below the 60% reduction target. The tested interaction and reveal samples show no material regression. Field performance and physical-device installation still need validation. [Compression Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Compression_Streams_API) · [Offline operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation)

## Verification and remaining release work

The release matrix contains 202 automated cases. TypeScript contributes 90 cases and the Python pipeline contributes 31. The production browser matrix contains 69 Chromium cases across desktop, Pixel 7 and 320-pixel layouts, six desktop Firefox cases and six mobile WebKit cases. It retains the 168 cases present in VOYAGER. The cross-browser projects verify UTC rollover and replays, Wormhole order and sharing failures, import preview and replacement, offline reopen and saved-flight recovery, cold resource loading and keyboard play. Chromium also verifies rejection of a candidate with corrupt content, open-tab protection, and activation after flight completion. Factual content validation, production build, Python formatting, deterministic source rebuild and the dependency audit passed. The rebuild preserved the tracked content and review files byte-for-byte.

Production Safari on Apple devices, physical installation and keyboards, human assistive-technology checks, field performance and independent factual approval remain open. Testing uses authored fixtures and no external playtest evidence. V1.0 Odyssey requires founder acceptance and release authorization for external distribution.
