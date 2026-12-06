# QUASARITY V0.2.1 SUPERNOVA delivery

QUASARITY now has a quasar mark, branded browser metadata, and the landing tagline “Extraordinary answers. Extraordinary distances.” Launch Control offers the seven-round flagship expedition and the untimed Observatory. Observatory awards 60 points per correct answer, up to 420, and keeps its results outside the flagship best score. Flagship reveals explain answer qualification and the basis for each editorial rarity estimate.

The [GitHub repository](https://github.com/PaarthSh4rma/quasarity) retains its existing history and public visibility under the new name. SUPERNOVA is a local milestone pending publication approval. The application was verified from a local production export.

## Inventory and editorial audit

| Category | Flagship | Observatory | Total |
| --- | ---: | ---: | ---: |
| Astronomy | 7 | 2 | 9 |
| Chemistry | 0 | 60 | 60 |
| Cinema | 4 | 0 | 4 |
| Cricket | 2 | 0 | 2 |
| Football | 2 | 0 | 2 |
| Geography | 0 | 212 | 212 |
| History | 3 | 0 | 3 |
| Literature | 4 | 1 | 5 |
| Mathematics | 1 | 99 | 100 |
| Nature | 1 | 0 | 1 |
| Science | 1 | 0 | 1 |
| Technology | 3 | 1 | 4 |
| **Total** | **28** | **375** | **403** |

The [audit](../data/generated/supernova-audit.json) covers all 380 inherited questions. Five passed the flagship criteria. The other 375 remain playable in Observatory, including all lexical filters, most numerical prompts and questions whose earlier rarity anchors lack sufficient context. All 23 newly authored and validated questions qualified for flagship. The compiler recorded zero rejected new candidates. The [V0.2 bank](../data/generated/content-2.json) still records its 539 original compilation rejections.

The bank has 1,517 canonical entities and 51 active template identifiers. This includes 41 reusable template families, 26 inherited and 15 new, plus 10 inherited one-off prompts. The largest families are shared borders (74), divisors (46) and prime factors (32). Across the 21 flagship template identifiers, First Folio genres and Best Picture each contribute three questions. Per-template counts are in the [compiled manifest](../data/generated/content-3.json).

The 12-category and 40-family targets are met. Astronomy accounts for exactly 25% of flagship inventory. The playable bank is 597 questions short of 1,000, and flagship is 472 short of 500. No category has reached 30 approved-for-sampling questions, against the target of eight categories. The new inventory uses bounded, attributable answer sets with a question-specific basis for ranking each answer. Additional source selection, question authoring and independent review are needed to reach the volume targets.

## Provenance and rarity estimates

The [curated source file](../data/curated/supernova-facts.json) links each new authored question to authoritative factual references. Examples include NASA mission records, the Folger Shakespeare Library, FIFA and ICC tournament histories, the Academy Awards database, founding records from the UN and NATO, and IETF HTTP specifications. New prompts use selected facts, original wording and no imported media. The existing country data retain ODbL attribution and the element data retains MIT attribution. The static build preserves the licensed downloads and source notices.

Automated validation checks reproducibility, structural constraints, completeness of ranking inputs and duplicate-answer risks. Source review checks factual scope and answer membership. Editorial review estimates the relative salience of valid answers in the exact prompt context. The [rarity review](review/supernova-rarity.md) describes the evidence, score transform, and limitations of using general attention as a proxy for recall. There are no measured player response rates. The [independent review sample](review/supernova-sample.md) and [volunteer playtest protocol](review/supernova-playtest.md) are ready for use. Independent factual acceptance, perceived fairness and replay motivation remain unmeasured.

## Expedition simulation

In [1,000 consecutive seven-round flights](measurements/supernova-simulation.json), the sampler covered all 28 eligible questions. It used no unranked questions or constraint relaxations, repeated no question from the preceding 7 or 14 rounds, and selected no within-flight answer-set pair with Jaccard similarity above 0.45. The preceding-28 window contained 6,972 of 7,000 selected questions, as expected once the 28-question pool is exhausted. Seven distinct categories appeared in 998 flights, and six appeared in two.

Astronomy was the most frequently selected category at 1,002 of 7,000 rounds (14.31%). The largest template share was First Folio genres at 773 rounds (11.04%). The synthetic always-lowest and always-highest strategies scored 140 and 700 respectively. The simulation measures composition and score bounds. Its fixed answer selection supplies no estimate of actual player performance.

## Compatibility and verification

The existing browser storage namespace and player identity remain in use. The bundled `content-1` and `content-2` checksums, content resolution, rulesets and score calculations remain stable. Tests cover reopening an archived flight, applying its original scores after a refresh, preserving canonical answer IDs and starting new flights with `content-3`. `Quasar` is the display label for the highest rarity tier in current content. Historical reveals preserve the old display label.

The automated suite contains 74 TypeScript tests, 25 Python tests and 36 Chromium browser cases, including the 125 existing cases. Verification also includes lint, type checking, offline content generation and validation, Black for `tools/knowledge` as configured in CI, the npm dependency audit, and the Next.js static export. Browser cases cover the landing page, Observatory, a complete scored flagship flight, accessibility, reload and save recovery, and changes in another tab. They run at 1280 px, Pixel 7 and 320 px viewport sizes.

The local Node benchmark measured 58.1 ms for registry initialization, 0.028 ms p95 answer validation and 0.328 ms p95 expedition sampling. The compiled bank is 1,702,745 bytes raw, 119,505 bytes gzip and 78,508 bytes Brotli. Production browser timings use local, unthrottled Chromium with four test workers. See [desktop](measurements/v021-browser-desktop-chromium.json), [Pixel 7](measurements/v021-browser-mobile-chromium.json) and [320 px](measurements/v021-browser-small-mobile.json) measurements.

## Rendered production captures

| View | Desktop | Pixel 7 | 320 px |
| --- | --- | --- | --- |
| Launch | [Capture](screenshots/v021-desktop-chromium-launch.png) | [Capture](screenshots/v021-mobile-chromium-launch.png) | [Capture](screenshots/v021-small-mobile-launch.png) |
| Flagship question | [Capture](screenshots/v021-desktop-chromium-gameplay.png) | [Capture](screenshots/v021-mobile-chromium-gameplay.png) | [Capture](screenshots/v021-small-mobile-gameplay.png) |
| Flagship reveal | [Capture](screenshots/v021-desktop-chromium-reveal.png) | [Capture](screenshots/v021-mobile-chromium-reveal.png) | [Capture](screenshots/v021-small-mobile-reveal.png) |
| Observatory reveal | [Capture](screenshots/v021-desktop-chromium-chemistry-reveal.png) | [Capture](screenshots/v021-mobile-chromium-chemistry-reveal.png) | [Capture](screenshots/v021-small-mobile-chemistry-reveal.png) |
| Expedition report | [Capture](screenshots/v021-desktop-chromium-report.png) | [Capture](screenshots/v021-mobile-chromium-report.png) | [Capture](screenshots/v021-small-mobile-report.png) |

Flagship replay freshness is bounded by the small eligible pool. Its editorial anchors may vary in perceived rarity across regions and audiences. Observatory still skews heavily toward geography, mathematics and chemistry. Safari, Firefox and physical mobile devices were outside this verification run. The [limitations register](limitations.md) tracks these and the remaining review work.
