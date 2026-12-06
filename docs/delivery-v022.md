# QUASARITY V0.2.2 STELLAR NURSERY delivery

STELLAR NURSERY meets the flagship minimum with **258 eligible questions across all 12 categories**. Seven categories contain at least 20 eligible questions, and the largest, Cinema, is 45 of 258 (17.44%). Observatory has **357** unranked practice questions. The current bank has **615** unique playable questions, 3,477 canonical entities and 97 active template identifiers.

| Category | Flagship | Observatory | Total |
| --- | ---: | ---: | ---: |
| Astronomy | 16 | 2 | 18 |
| Chemistry | 9 | 51 | 60 |
| Cinema | 45 | 0 | 45 |
| Cricket | 23 | 0 | 23 |
| Football | 29 | 0 | 29 |
| Geography | 19 | 203 | 222 |
| History | 36 | 0 | 36 |
| Literature | 24 | 1 | 25 |
| Mathematics | 1 | 99 | 100 |
| Nature | 25 | 0 | 25 |
| Science | 20 | 0 | 20 |
| Technology | 11 | 1 | 12 |
| **Total** | **258** | **357** | **615** |

The stretch targets still need 242 flagship questions, 385 total questions, and six more categories at 30. The 28 original SUPERNOVA flagship questions retain their earlier calibration. No user scores were used to rank answers.

## Content by batch

| Batch | Delivered |
| --- | --- |
| 1. Recover existing datasets | Audited all 375 Observatory questions. Promoted nine geography and nine chemistry prompts with verified familiarity and documented contextual contrasts. |
| 2. Expand structured knowledge | Added 123 across geography (10), astronomy (9), history (33), science and technology (27), literature (20), and natural history (24). |
| 3. Popular culture and sport | Added 89 across Football (27), Cricket (21), and Cinema (41). |
| 4. Integrate and verify | Validated all memberships, score bands, archives and available aliases. Rejected three directing-Oscar candidates whose answer sets nearly duplicated Best Picture from the same era. |

| Playable pack | New questions |
| --- | ---: |
| Planet Earth | 10 |
| The Cosmos | 9 |
| Civilisation | 33 |
| The Beautiful Game | 27 |
| The Gentleman’s Game | 21 |
| Science and Technology | 27 |
| Arts and Stories | 61 |
| The Living World | 24 |
| **Total** | **212** |

The largest flagship families are wild mammal taxonomy (16), Nobel physics laureates (12), and Best Picture (10). The compiler's [manifest](../data/generated/content-4.json) records the complete category and template distributions and upstream source hashes. The [audit](../data/generated/nursery-audit.json) contains the disposition of every prior Observatory prompt and the three new rejected memberships. It records 37 explicit pilot candidates, 18 promotions and 19 candidates left in Observatory. The remaining practice questions exclude territory-dependent, mechanical or shallow prompts from flagship scoring.

## Factual evidence and familiarity

The packs use named datasets, official winner and competition records, and time-limited factual memberships. The compiler checks memberships, answer count, aliases, scope, versioned provenance and answer-set duplication. Eight new questions have fewer than six distinct answers and require an explicit rationale. The rest have at least six.

- OpenFootball's CC0 tournament datasets supply the completed FIFA and UEFA brackets and venue registers, with format and match counts checked against organizer records. Academy facts use the attributed Fontes and Lu CC0 data and the official awards database. [OpenFootball World Cup](https://github.com/openfootball/worldcup.json), [OpenFootball Euro](https://github.com/openfootball/euro.json), [FIFA archive](https://www.archives.fifa.com/fifa_world_cup), [UEFA archive](https://www.uefa.com/uefaeuro/history/), [Academy Awards Database](https://awardsdatabase.oscars.org/).
- Cricsheet tournament and player-identity records retain the included Open Data Commons Attribution licence and link. Only completed editions with corroborated match counts were selected. The 2017 Women's World Cup and 2018 Women's T20 World Cup each excluded one fixture abandoned before a ball was bowled, as documented by the ICC. [Cricsheet licence](https://cricsheet.org/licensing/), [2017 washout](https://www.icc-cricket.com/news/new-zealand-south-africa-share-points-after-washout), [2018 washout](https://www.icc-cricket.com/media-releases/england-sri-lanka-split-points-after-washout).
- The living-world pack uses a verified Mammal Diversity Database 2.5 snapshot and authoritative selected taxonomy records. Other primary references include NASA, the UN, IANA, ACM, the Booker archive, the World Science Fiction Society and Nobel Prize Outreach. The curated input stores factual names, source links and selected classifications. Source prose, biographies, cover images, media and award motivations are excluded. [Mammal Diversity Database v2.5](https://doi.org/10.5281/zenodo.21654811), [Curated pack inputs](../data/curated/nursery-packs.json).
- Existing country and element data keep their ODbL and MIT attribution and downloadable notices. The new static export offers the current derivative database and both archived generated databases.

The Wikimedia run attempted 465 identity mappings. It recorded 446 complete English Wikipedia attention series and withheld 19 unverified mappings. The measured window is December 2025 through November 2026. The Wikidata Action API returned a lag error. The official per-item EntityData endpoint supplied the successful fallback. See the [methods and 28-question comparison](review/nursery-familiarity.md).

| Validation or evidence | Questions |
| --- | ---: |
| Automatically validated playable bank | 615 |
| Flagship with editorial-only estimates | 240 |
| Flagship with Wikimedia-assisted contextual estimates | 18 |
| Independently human-reviewed for this milestone | 0 |
| Calibrated with real player responses | 0 |

Volunteer review includes a version-pinned [stratified sample](review/nursery-sample.md), written ratings and disputed answers, and a separate first-answer mode. [Local playtest and JSON export instructions](review/nursery-playtest.md).

## Sequential expedition simulation

The [runtime simulation](measurements/nursery-simulation.json) sampled 1,000 consecutive seven-round expeditions and encountered all 258 flagship questions. No round was unranked. The maximum within-flight answer-set Jaccard overlap was 0.32, below the 0.45 target. No flight relaxed its constraints. All flights had five or more categories, with seven in 993 flights, six in four, and five in three.

| Previous rounds | Repeats in 7,000 rounds |
| ---: | ---: |
| 7 | 0 |
| 14 | 0 |
| 28 | 0 |
| 56 | 0 |
| 140 | 2,397 |

SUPERNOVA reported 6,972 repeats in its preceding-28 exposure test. The newest run had zero repeats in that window. Its largest category (Cinema) accounted for 917 of 7,000 rounds (13.10%), and its largest template (wild mammal taxa) for 463 (6.61%). Each question occurred between 12 and 43 times. The difficulty heuristic classified 395 rounds as general, 6,569 as intermediate and 36 as expert.

The synthetic always-obvious, always-maximum and uniform-random-valid strategies averaged 140, 700 and 435.66 points. These are scoring checks. Actual player enjoyment and answer probability require separate human observations.

## Verification and performance

All 150 cases passed, including the 135 prior cases. The final suite ran 77 TypeScript cases, 31 Python cases and 42 production Chromium cases across the three viewport projects. Lint, type checking, Black, content regeneration and the production build passed. The npm audit found zero dependency vulnerabilities. Checks cover original version checksums, preserved historical score interpretation, local export, separate calibration, reproducible acquisition cache, missing data, source provenance, and the full production expedition flow. The Python compiler runs offline.

The current bundle is 3,187,575 bytes raw, 255,394 bytes gzip and 165,091 bytes Brotli. In the local Node run the registry initialized in about 67 ms, p95 answer validation was 0.041 ms, and p95 sampling was 2.95 ms. The browser measurement files record unthrottled local production timings with concurrent workers for [desktop](measurements/v022-browser-desktop-chromium.json), [Pixel 7](measurements/v022-browser-mobile-chromium.json), and [320 px](measurements/v022-browser-small-mobile.json).

| Production capture | Desktop | Pixel 7 | 320 px |
| --- | --- | --- | --- |
| Launch Control | [View](screenshots/v022-desktop-chromium-launch.png) | [View](screenshots/v022-mobile-chromium-launch.png) | [View](screenshots/v022-small-mobile-launch.png) |
| Flagship game | [View](screenshots/v022-desktop-chromium-gameplay.png) | [View](screenshots/v022-mobile-chromium-gameplay.png) | [View](screenshots/v022-small-mobile-gameplay.png) |
| Answer reveal | [View](screenshots/v022-desktop-chromium-reveal.png) | [View](screenshots/v022-mobile-chromium-reveal.png) | [View](screenshots/v022-small-mobile-reveal.png) |
| Observatory reveal | [View](screenshots/v022-desktop-chromium-chemistry-reveal.png) | [View](screenshots/v022-mobile-chromium-chemistry-reveal.png) | [View](screenshots/v022-small-mobile-chemistry-reveal.png) |
| Playtest feedback | [View](screenshots/v022-desktop-chromium-playtest.png) | [View](screenshots/v022-mobile-chromium-playtest.png) | [View](screenshots/v022-small-mobile-playtest.png) |
| Expedition report | [View](screenshots/v022-desktop-chromium-report.png) | [View](screenshots/v022-mobile-chromium-report.png) | [View](screenshots/v022-small-mobile-report.png) |

The current milestone is local. See the [limitations register](limitations.md) for review, licensing scope and runtime constraints.
