# ADR 0002: Small reviewed content bundle and estimated rarity

Status: accepted, 2026-12-06.

Ship a small authored bank for the first gameplay slice instead of claiming 300 validated questions. Source pages substantiate individual factual sets; no source prose, images, proprietary bank or popularity dataset is copied. Mathematical predicates are computed locally. Each fact set records review date, source and editorial salience rationale.

Rarity v1 is explicitly an editorial estimate, not response frequencies. An answer's prominence rank is curated per question, with equal ranks permitted. For n distinct known rank levels, score = round(20 + 80 * (rankIndex / (n - 1))). Lower prominence means a larger rank. If all ranks tie, or rank is missing, use 60. No unknown answer gets an extreme rarity bonus. Aliases share canonical scores. All sets share bounds and midpoint, but cross-question equivalence remains approximate and the small-bank prior is a limitation.

Tiers: Common <36, Uncommon <52, Rare <68, Epic <84, Legendary <96, Outlier otherwise. Maximum 100 per round and 700 per expedition. Fictional flight progress is score / 700, independent of real astronomical distances. Future observed scoring needs Bayesian smoothing, abuse controls and minimum samples, and must use a new snapshot version.
