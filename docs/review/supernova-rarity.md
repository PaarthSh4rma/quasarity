# SUPERNOVA rarity model review

Every eligible prompt carries its own salience evidence and reason. The picker never admits an unranked question to flagship play. The original audit records answer count, prior coverage, strategic depth, expected distortions and rejection rationale for all 380 inherited questions.

| Approach | Evidence and decision |
| --- | --- |
| Wikipedia pageviews | Wikimedia publishes aggregates under [CC0 1.0](https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html). Views measure attention to an article, not spontaneous recall in a particular prompt. Language, news spikes, redirects and shared pages would need explicit handling. No data imported. |
| Search interest | Relative query interest is geography- and time-dependent, as Google Trends explains. A title, team or person can be searched for unrelated reasons. No data imported. |
| Recognition and category priors | Useful as secondary evidence. The old global anchors were insufficient to rank a candidate in its actual answer set. Kept for historical scores. |
| Contextual editorial bands | Used for the new bounded lists. Each has a plausible safe answer, an intermediate step and at least one specialist anchor. We retain ties within tiers and record the reasoning next to each prompt. |
| Empirical surprisal | Requires respondents and a calibrated denominator. No population sample or response probabilities are available. Deferred. |

The unchanged editorial-1 rank transform maps three known bands to 20, 60 and 100. Older independently authored prompts may have more than three ranks. New practice questions have no differentiated ranks and award 60. Outliers in external metrics cannot affect scores since the compiler imports none. Missing bands disqualify a flagship candidate. The cap and minimum answer size bound extremes, but a narrow set can still be easier to memorize. The editorial estimates are English-language hypotheses and may vary by region or era. Independent acceptance and the [human playtest](supernova-playtest.md) are pending.

For example, `The Comedy of Errors` has one canonical ID. Its recall cue differs when naming a First Folio comedy versus naming a play first printed in the Folio. A deterministic regression exercises the different scores. The simulation uses synthetic always-lowest and always-highest policies only and never infers human enjoyment or win rates.

References for follow-up evaluation are [Wikimedia Analytics API](https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/) and [Google Trends data FAQ](https://support.google.com/trends/answer/4365533).
