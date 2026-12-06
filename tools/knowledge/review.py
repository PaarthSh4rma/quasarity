"""Deterministic stratified human review, not a human acceptance assertion."""

from collections import defaultdict
from .model import checksum


def score(entity_id, q):
    value = q["priors"][entity_id]
    ranks = sorted({v for v in q["priors"].values() if v is not None})
    if value is None or len(ranks) < 2:
        return 60
    # JavaScript Math.round, including x.5 ties, rather than Python's bankers' rounding.
    return int(20 + 80 * ranks.index(value) / (len(ranks) - 1) + 0.5)


def human_review(bundle):
    grouped = defaultdict(list)
    for q in bundle["questions"]:
        grouped[q["templateId"]].append(q)
    entities = {e["id"]: e for e in bundle["entities"]}
    lines = [
        "# IGNITION stratified content review",
        "",
        "**Status: automatically validated; awaiting independent human factual and editorial acceptance.**",
        "",
        f"Content: {bundle['version']} · checksum: {bundle['checksum']}",
        "",
        "One deterministic sample from every active template family, including all original fixture families. Complete answer sets are included; the sample is not a claim of corpus-wide human review.",
        "",
    ]
    for template, questions in sorted(grouped.items()):
        q = min(
            questions, key=lambda q: checksum({"seed": "cto-review-1", "id": q["id"]})
        )
        lines += [
            f"## {template}",
            "",
            f"**{q['prompt']}**",
            "",
            f"ID: `{q['id']}`",
            f"Parameters: `{q['parameters']}`",
            f"Category: {q['category']} · difficulty: {q['difficulty']} (heuristic-1, not calibrated)",
            f"Difficulty rationale: {q['difficultyRationale']}",
            f"Coverage: {q['coverage']}",
            f"Source: [{q['source']['title']}]({q['source']['url']})",
            f"Status: {q['reviewStatus']}",
            "",
            "| Complete valid answer | Estimated score | Prior |",
            "| --- | ---: | --- |",
        ]
        for id in sorted(
            q["answerIds"], key=lambda id: (-score(id, q), entities[id]["name"])
        ):
            lines.append(
                f"| {entities[id]['name']} | {score(id,q)} | {q['priors'][id] if q['priors'][id] is not None else 'neutral: no justified prominence data'} |"
            )
        lines += [
            "",
            "Known ambiguities: " + str(q["ambiguities"]),
            f"Rarity assumptions: {q['priorRationale']}",
            "",
            "Human reviewer: pending · Decision: pending · Notes: pending",
            "",
        ]
    return "\n".join(lines).rstrip()
