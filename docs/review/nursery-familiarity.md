# Wikimedia familiarity and contextual rarity

| Term | Meaning |
| --- | --- |
| Entity familiarity | A general exposure cue, measured here as the median monthly English Wikipedia article views from human-classified traffic. |
| Answer salience | How likely a particular name is to come to mind for a specific prompt, supported by contextual editorial anchors. |
| Estimated rarity | The points awarded from the question's contextual ranks using the existing editorial-1 transform. |
| Observed response frequency | The distribution of real, consented first answers for a particular prompt and cohort. No observations of this kind have been collected. |

## Acquisition and reproduction

The locked [observation snapshot](../../data/snapshots/nursery-familiarity.json) uses December 2025 through November 2026, twelve complete months. English Wikipedia's Action API resolves title redirects, confirms the associated item and identifies disambiguation pages. Wikidata's EntityData endpoint corroborates the sitelink and a country's ISO alpha-3 or an element's atomic number. Other entities require an exact, reviewed title. Fragment links, mismapped claims and disambiguation items are withheld. Each accepted monthly response includes the recorded title, request, UTC timestamp, checksum and twelve observations.

Wikimedia's aggregate counters and Wikidata structured mappings permit CC0 reuse. The client uses the project URL in an identifying user agent, no account or cookie, sequential requests spaced at least 0.55 seconds apart and capped retries with exponential backoff and `Retry-After` support. This stays below Wikimedia's stated identified-client limit for its Action and REST APIs. Persistent service errors end collection after bounded retries. The validated snapshot is replaced only after a complete acquisition run. [Analytics API access policy](https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html) · [Wikidata structured-data licence](https://www.wikidata.org/wiki/Wikidata:Licensing) · [Wikimedia API limits](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits)

```sh
python3 -m tools.knowledge.familiarity --output /tmp/quasarity-familiarity.json
```

The default reusable raw cache is `.cache/nursery/`. Preserve it to replay the exact request payloads. The command also supports an explicit cache path and a bounded `--limit` for diagnostics. A complete zero-count time series is a valid signal. An absent month, duplicate month, wrong scope or unresolved identity supplies no signal. An interrupted run may leave an adjacent `.partial` checkpoint. Compilation reads the checked-in lock entirely offline. Refreshing an acquisition is a new snapshot, since current sitelinks and retrieval timestamps can change even for a fixed historical interval.

The first Wikidata Action API batch returned `maxlag` for the Wikibase Query Service replica. Retrying through the official per-item EntityData route completed the run. The 19 withheld identities remain listed with their attempted titles and request evidence in the snapshot. [Wikidata data access](https://www.wikidata.org/wiki/Wikidata:Data_access)

## Rarity evaluation

Within a prompt, the candidate algorithm compares median views only when at least four mapped values show at least a threefold spread. It assigns relative bands by thirds and retains ties at the cutoff. A reviewed recovery prompt needs at least 75% applicable mappings, named obvious and specialist anchors, six or more possible answers and all three contextual bands. Unmapped middle answers remain neutral within the question. Raw attention can nominate a secondary safe answer. The highest band requires a documented specialist anchor.

The comparison covered all 28 SUPERNOVA flagship questions. It matched 171 of 227 answer slots to a complete twelve-month record. The spread rule admitted 143 slots for relative ranking, including two opposing-tier disagreements with the earlier editorial classification. A conservative blend pinned the earlier obvious and specialist tiers, allowed movement only within interior bands and preserved the count of distinct ranks. It changed zero archived scores. The current model preserves the archival bundle and uses the familiarity-assisted method only for the 18 recovered questions. [Per-prompt comparison and Observatory audit](../../data/generated/nursery-audit.json)

One language edition overrepresents its readership and stable high-traffic topics. Search and article visits answer different questions from recall. Identity verification still misses some precise articles, changes in titles can split traffic, and English Wikipedia interest can be high for an event-driven reason. A full year and the median reduce short-lived spikes. Candidate-specific anchors cover regional or subject-specific contrasts, but their suitability remains a hypothesis until independent reviewers and volunteers test it.

New structured packs use editorial priors. Cues include prominent wins, a final or headline performance and better-known members of taxonomy or award cohorts. Eight new questions have four or five answers and carry written justifications. Their top score still warrants separate fairness review.
