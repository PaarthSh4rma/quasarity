"""Compile the STELLAR NURSERY content packs and audit familiarity evidence."""

import argparse
from collections import Counter
from copy import deepcopy
import json
from pathlib import Path
from statistics import median

from .adapters import ROOT, entity
from .compiler import duplicate_reason, validate_candidate
from .familiarity import MONTHS, SNAPSHOT
from .model import (
    Parameter,
    QualityError,
    Template,
    canonical_json,
    checksum,
    normalize,
)
from .review import human_review, score
from .supernova import slug

BASE = Path("data/generated/content-3.json")
OUTPUT = Path("data/generated/content-4.json")
AUDIT = Path("data/generated/nursery-audit.json")
REVIEW = Path("docs/review/nursery-sample.md")
PACKS = Path("data/curated/nursery-packs.json")
RECOVERY = Path("data/curated/nursery-recovery.json")


def attention(observations, identifier):
    row = observations.get(identifier, {})
    values = row.get("monthly", [])
    if row.get("status") != "observed" or len(values) != 12:
        return None
    if any(type(value) is not int or value < 0 for value in values):
        raise QualityError(f"invalid_monthly_observation:{identifier}")
    return median(values)


def relative_bands(question, observations):
    views = {
        identifier: attention(observations, identifier)
        for identifier in question["answerIds"]
    }
    ordered = sorted(value for value in views.values() if value is not None)
    if len(ordered) < 4 or ordered[-1] < max(1, ordered[0]) * 3:
        return {}, views
    low, high = ordered[len(ordered) // 3], ordered[-1 - len(ordered) // 3]
    bands = {
        identifier: (1 if value > high else 3 if value < low else 2)
        for identifier, value in views.items()
        if value is not None
    }
    return bands, views


def contextual_override(question, observations, anchors):
    bands, views = relative_bands(question, observations)
    obvious, specialist = set(anchors["obvious"]), set(anchors["specialist"])
    identifiers = set(question["answerIds"])
    if (
        not obvious
        or not specialist
        or (obvious & specialist)
        or not (obvious | specialist) <= identifiers
    ):
        raise QualityError("invalid_context_anchors")
    if len(bands) * 4 < len(views) * 3:
        return None, len(bands)
    # Raw attention may nominate a safe secondary answer. Only a contextual
    # specialist assessment can award the maximum, and unclear cases stay neutral.
    priors = {
        identifier: min(2, bands.get(identifier, 2)) for identifier in identifiers
    }
    priors.update(dict.fromkeys(obvious, 1))
    priors.update(dict.fromkeys(specialist, 3))
    return (priors if set(priors.values()) == {1, 2, 3} else None), len(bands)


def counterfactual(question, measured):
    priors = question["priors"]
    order = sorted(set(priors.values()))
    # Treat documented specialist tiers and safe tiers as anchors. Only move
    # observed middle answers within the range of interior editorial ranks.
    if len(order) <= 3:
        return question
    blended = priors.copy()
    for identifier, band in measured.items():
        index = order.index(priors[identifier])
        if 0 < index < len(order) - 1:
            blended[identifier] = order[max(1, min(len(order) - 2, index + band - 2))]
    # Preserve the original scoring scale and every distinct level.
    return (
        {**question, "priors": blended}
        if len(set(blended.values())) == len(order)
        else question
    )


def compare(question, observations):
    relative, views = relative_bands(question, observations)
    ranked = {id: question["priors"][id] for id in relative}
    ranks = sorted(set(ranked.values()))
    disagreement = (
        sum(
            abs(
                (1 if prior == ranks[0] else 3 if prior == ranks[-1] else 2)
                - relative[id]
            )
            == 2
            for id, prior in ranked.items()
        )
        if len(ranks) > 1
        else 0
    )
    projected = counterfactual(question, relative)
    gaps = [abs(score(id, question) - score(id, projected)) for id in ranked]
    return {
        "id": question["id"],
        "answers": len(views),
        "observed": sum(value is not None for value in views.values()),
        "attentionRanked": len(relative),
        "oppositeTiers": disagreement,
        "contextualBlendChanged": sum(gap > 0 for gap in gaps),
        "contextualBlendTotalAbsolutePoints": sum(gaps),
        "contextualBlendMaximumPointChange": max(gaps, default=0),
        "missing": [id for id, value in views.items() if value is None],
        "decision": "keep-contextual-editorial",
    }


def review_recovery(questions, observations, selected):
    audit, applied = [], set()
    for q in questions:
        if q["rarity"]["eligible"]:
            continue
        bands, views = relative_bands(q, observations)
        measured = sum(value is not None for value in views.values())
        anchors = selected.get(q["id"])
        family = q["templateId"]
        if anchors:
            if len(q["answerIds"]) < 6 or not anchors["reason"].strip():
                raise QualityError("recovery_requires_six_answers_and_context")
            priors, _ = contextual_override(q, observations, anchors)
            reason = "Insufficient mapped attention spread or coverage for this reviewed prompt."
            if priors:
                reason = anchors["reason"]
                q.update(priors=priors, priorRationale=reason)
                q["rarity"].update(
                    eligible=True, reason=reason, signal="familiarity-context-v1"
                )
                applied.add(q["id"])
        elif family.startswith("math.") or q["id"] == "small-primes":
            reason = "Computation and number properties have no defensible familiarity model."
        elif family.startswith(("geo.", "chem.")):
            reason = "Repetitive constraint, narrow answer set or unresolved source scope. No contextual promotion."
        else:
            reason = "Small set with insufficient contrast or no independently scoped recall evidence."
        audit.append(
            {
                "id": q["id"],
                "family": family,
                "answers": len(views),
                "observed": measured,
                "differentiated": len(bands),
                "candidate": anchors is not None,
                "promoted": q["id"] in applied,
                "reason": reason,
            }
        )
    return audit, applied


def pack_questions(packs, questions, sources, registry):
    report, rejected = Counter(), []
    canonical_names = {
        (e["type"], normalize(e["name"])): e["id"] for e in registry.values()
    }
    for pack in packs["packs"]:
        for family in pack["families"]:
            family_id, kind = family["id"], family["kind"]
            ref = packs["sources"][family["source"]]
            source_id = f"nursery:{family_id}"
            source = {
                "id": source_id,
                "version": packs["version"],
                "snapshotDate": packs["checked"],
                "url": ref["url"],
                "attribution": ref["title"],
                "scope": ref["scope"],
                "license": ref["license"],
                "files": sorted(ref.get("inputSha256", {})),
            }
            accepted = False
            for row in family["questions"]:
                part = row["scope"]
                qid = f"{family_id}:{slug(part)}"
                minimum = 4 if row.get("smallSetJustification") else 6
                difficulty = row.get("difficulty", family["difficulty"])
                template = Template(
                    id=family_id,
                    category=family["category"],
                    entity_type=kind,
                    source_id=source_id,
                    parameters={"scope": Parameter("string", choices=(part,))},
                    prompt=lambda p: family["wording"].format(**p),
                    predicate=lambda p: dict(op="eq", field="scope", value=p["scope"]),
                    candidates=lambda _: [{"scope": part}],
                    difficulty=difficulty,
                    rationale=family["difficultyRationale"],
                    minimum=minimum,
                    maximum=55,
                )
                try:
                    members = []
                    for band, values in enumerate(row["bands"], 1):
                        for value in values:
                            name, *aliases = value.split("|")
                            identifier = canonical_names.get(
                                (kind, normalize(name)), f"{kind}:{slug(name)}"
                            )
                            existing = registry.get(identifier)
                            if kind == "country" and existing is None:
                                raise QualityError(f"unknown_country:{name}")
                            if existing:
                                name = existing["name"]
                            members.append(
                                entity(
                                    identifier,
                                    name,
                                    kind,
                                    family["category"],
                                    {"scope": part, "band": band},
                                    [
                                        *aliases,
                                        *(existing["aliases"] if existing else []),
                                    ],
                                    source,
                                )
                            )
                    if (
                        len(row["bands"]) != 3
                        or not all(row["bands"])
                        or not row["basis"]
                    ):
                        raise QualityError("missing_contextual_contrast")
                    prompt, predicate, answers, ambiguities = validate_candidate(
                        template,
                        {"scope": part},
                        members,
                        {source_id: source},
                    )
                    ids = [member["id"] for member in answers]
                    if any(
                        qid == q["id"] or normalize(prompt) == normalize(q["prompt"])
                        for q in questions
                    ):
                        raise QualityError("duplicate_prompt_or_id")
                    reason, original = duplicate_reason(ids, questions)
                    if reason:
                        raise QualityError(f"{reason}:{original}")
                except QualityError as error:
                    rejected.append(
                        {"id": qid, "pack": pack["name"], "reason": str(error)}
                    )
                    continue
                accepted = True
                report[pack["name"]] += 1
                for member in answers:
                    identifier = member["id"]
                    canonical_names[(kind, normalize(member["name"]))] = identifier
                    if identifier not in registry:
                        new = deepcopy(member)
                        new["attributes"] = {}
                        new["description"] = (
                            f"{new['name']} appears in the cited factual record."
                        )
                        registry[identifier] = new
                    existing = registry[identifier]
                    existing["sourceIds"] = sorted(
                        set(existing["sourceIds"] + [source_id])
                    )
                basis = row["basis"]
                questions.append(
                    {
                        "id": qid,
                        "category": family["category"],
                        "prompt": prompt,
                        "hint": family.get(
                            "hint", "Enter one name or an accepted spelling."
                        ),
                        "source": dict(
                            url=source["url"],
                            title=source["attribution"],
                            verified=source["snapshotDate"],
                            license=source["license"],
                        ),
                        "sourceIds": [source_id],
                        "answerIds": ids,
                        "aliasOverrides": {e["id"]: e["aliases"] for e in answers},
                        "priors": {e["id"]: e["attributes"]["band"] for e in answers},
                        "priorRationale": basis,
                        "validity": "Complete within the cited membership and stated time range.",
                        "difficulty": difficulty,
                        "difficultyModel": "heuristic-1",
                        "difficultyRationale": template.rationale,
                        "templateId": family_id,
                        "templateVersion": 1,
                        "parameters": {"scope": part},
                        "predicate": predicate,
                        "coverage": row.get("coverage", prompt),
                        "reviewStatus": "source-checked-awaiting-independent-human-review",
                        "validationVersion": 2,
                        "ambiguities": ambiguities,
                        "rarity": {
                            "eligible": True,
                            "reason": basis,
                            "signal": "question-editorial-v1",
                            "regionalScope": "English-language contextual editorial estimate",
                        },
                        "pack": pack["name"],
                        "smallSetJustification": row.get("smallSetJustification"),
                    }
                )
            if accepted:
                sources.append(source)
    return report, rejected


def load(path):
    return json.loads((ROOT / path).read_text())


def compile_nursery():
    base = load(BASE)
    expected = (ROOT / "data/bundles/content-3.sha256").read_text().strip()
    if (
        base["checksum"] != expected
        or checksum({k: v for k, v in base.items() if k != "checksum"}) != expected
    ):
        raise QualityError("archived_content_3_changed")
    snapshot = load(SNAPSHOT)
    if (
        snapshot["months"] != MONTHS
        or checksum({k: v for k, v in snapshot.items() if k != "checksum"})
        != snapshot["checksum"]
        or snapshot["mappingChecksum"]
        != checksum(load("data/curated/nursery-articles.json"))
    ):
        raise QualityError("stale_or_modified_familiarity_snapshot")
    observations = snapshot["observations"]
    questions = base["questions"]
    comparison = [
        compare(q, observations) for q in questions if q["rarity"]["eligible"]
    ]
    recovery, recovered = review_recovery(questions, observations, load(RECOVERY))
    packs = load(PACKS)
    registry = {e["id"]: e for e in base["entities"]}
    sources = [
        *base["sources"],
        {
            "id": "wikimedia-attention",
            "url": "https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/",
            "attribution": "Wikimedia Foundation Analytics and Wikidata",
            "license": "CC0 1.0 (aggregate views and structured identity mappings)",
            "version": "enwiki-user-monthly-202512-202611",
            "snapshotDate": packs["checked"],
            "scope": "Bounded enwiki mappings and completed monthly observations.",
            "files": [],
        },
    ]
    for q in questions:
        if q["id"] in recovered:
            q["sourceIds"].append("wikimedia-attention")
    counts, rejected = pack_questions(packs, questions, sources, registry)
    questions.sort(key=lambda q: q["id"])
    flagship = [q for q in questions if q["rarity"]["eligible"]]
    distribution = Counter(q["category"] for q in flagship)
    if len(flagship) < 7 or max(distribution.values()) * 4 > len(flagship):
        raise QualityError(f"flagship_pool_balance:{dict(distribution)}")
    manifest = {
        "questionCount": len(questions),
        "entityCount": len(registry),
        "categoryCounts": dict(Counter(q["category"] for q in questions)),
        "templateCounts": dict(Counter(q["templateId"] for q in questions)),
        "flagshipCount": len(flagship),
        "practiceCount": len(questions) - len(flagship),
        "flagshipCategories": dict(distribution),
        "flagshipTemplates": dict(Counter(q["templateId"] for q in flagship)),
        "packInputs": {
            id: ref["inputSha256"]
            for id, ref in packs["sources"].items()
            if "inputSha256" in ref
        },
        "sourceChecksums": {
            str(path): checksum(load(path))
            for path in [RECOVERY, PACKS, SNAPSHOT.relative_to(ROOT)]
        },
        "originalChecksum": expected,
        "promotedCount": len(recovered),
        "newPackCounts": dict(counts),
        "newRejections": rejected,
        "editorialReview": "Independent factual and gameplay review pending.",
    }
    bundle = {
        "version": "content-4",
        "schemaVersion": 2,
        "scoringVersion": "editorial-1",
        "compositionVersion": "composition-4",
        "rulesetVersion": "knowledge-4",
        "questions": questions,
        "entities": sorted(registry.values(), key=lambda e: e["id"]),
        "legacyEntityMap": base["legacyEntityMap"],
        "sources": sources,
        "manifest": manifest,
    }
    bundle["checksum"] = checksum(bundle)
    return bundle, {
        "familiarityStatus": dict(
            Counter(row["status"] for row in observations.values())
        ),
        "recovery": recovery,
        "rankComparison": comparison,
        "rejected": rejected,
        "packCounts": dict(counts),
    }


def review(bundle):
    current = [
        q
        for q in bundle["questions"]
        if q.get("pack") or q["rarity"]["signal"] == "familiarity-context-v1"
    ]
    basic = human_review({**bundle, "questions": current}).replace(
        "IGNITION stratified", "STELLAR NURSERY stratified"
    )
    index = {e["id"]: e["name"] for e in bundle["entities"]}
    lines = [
        basic,
        "",
        "## Stratified pack sample",
        "",
        "Up to two further cards per new family. Review aliases, completeness, salience and difficulty.",
        "",
    ]
    families = {q["templateId"] for q in current}
    for family in sorted(families):
        cards = sorted(
            (q for q in current if q["templateId"] == family),
            key=lambda q: checksum({"seed": "cto-review-1", "id": q["id"]}),
        )
        for q in cards[1:3]:
            answers = ", ".join(
                f"{index[id]} ({score(id, q)})" for id in q["answerIds"]
            )
            lines.extend(
                [
                    f"- **{q['prompt']}** [{q['source']['title']}]({q['source']['url']})",
                    f"  {q['priorRationale']} {answers}",
                ]
            )
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=["build", "validate"])
    args = parser.parse_args()
    bundle, report = compile_nursery()
    outputs = {
        OUTPUT: canonical_json(bundle) + "\n",
        AUDIT: canonical_json(report) + "\n",
        REVIEW: review(bundle),
    }
    for path, contents in outputs.items():
        if args.operation == "build":
            (ROOT / path).write_text(contents)
        elif not (ROOT / path).exists() or (ROOT / path).read_text() != contents:
            raise SystemExit(f"Stale STELLAR NURSERY artifact: {path}")
    manifest = bundle["manifest"]
    print(
        f"STELLAR NURSERY: {manifest['flagshipCount']} flagship, {manifest['practiceCount']} Observatory, {len(report['rejected'])} rejections."
    )


if __name__ == "__main__":
    main()
