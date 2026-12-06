"""Audit the frozen IGNITION bank and compile the SUPERNOVA expansion."""

from collections import Counter
from copy import deepcopy
import argparse
import json
from pathlib import Path
import re

from .adapters import ROOT, entity
from .compiler import duplicate_reason, validate_candidate
from .model import (
    Parameter,
    QualityError,
    Template,
    canonical_json,
    checksum,
    normalize,
)
from .review import score

BASE = Path("data/generated/content-2.json")
FACTS = Path("data/curated/supernova-facts.json")
BUNDLE = Path("data/generated/content-3.json")
AUDIT = Path("data/generated/supernova-audit.json")
REVIEW = Path("docs/review/supernova-sample.md")

# These are separately assessed question-specific priors from the original authored slice.
LEGACY_ELIGIBLE = {
    "si-units": "Metre and second have familiar everyday uses. Mole and candela are easier to recall with specialist knowledge.",
    "platonic-solids": "Cube is a familiar everyday shape. Icosahedron and dodecahedron are more specialized names.",
    "safe-http": "GET is familiar from everyday browsing and introductory web development. TRACE is comparatively specialized.",
    "rhino-species": "White and black rhinoceroses are the familiar African anchors. Javan and Sumatran rhinoceroses broaden this particular list.",
    "eec-founders": "France and Germany have a familiar association with the early EEC. Luxembourg is an easily overlooked founding signatory.",
}


def slug(value):
    return re.sub("[^a-z0-9]+", "-", normalize(value)).strip("-")


def audit_old(question):
    name = question["id"]
    family = question["templateId"]
    ranks = len({rank for rank in question["priors"].values() if rank is not None})
    eligible = name in LEGACY_ELIGIBLE
    if eligible:
        reason, quality = (
            LEGACY_ELIGIBLE[name],
            "complete question-specific editorial estimates",
        )
    elif family.startswith("math.") or name == "small-primes":
        reason, quality = (
            "Recall or computation has no documented response salience.",
            "no applicable prominence evidence",
        )
    elif any(
        word in family
        for word in ("initial", "name-length", "prefix", "symbol", "parity", "capital")
    ):
        reason, quality = (
            "This naming or structural constraint needs separate playtesting and context-specific anchors.",
            "generic or missing priors",
        )
    elif family.startswith("legacy."):
        reason, quality = (
            "Small or highly familiar set offers limited strategic depth.",
            "legacy editorial estimate",
        )
    else:
        reason, quality = (
            "Entity familiarity is insufficient evidence for answer salience on this prompt.",
            "generic or missing priors",
        )
    return {
        "eligible": eligible,
        "answerCount": len(question["answerIds"]),
        "oldRankLevels": ranks,
        "priorQuality": quality,
        "strategicDepth": "usable contrast" if eligible else "practice",
        "distortion": (
            "Small sets can map two answers far apart. Editorial orders can vary by audience."
            if eligible
            else "Neutral scores avoid presenting unverified salience as a rare answer."
        ),
        "reason": reason,
        "signal": "question-editorial-v1" if eligible else None,
        "regionalScope": "English-language editorial hypothesis; no regional calibration",
    }


class FactualSetsAdapter:
    """Load independently authored bounded memberships and source references."""

    def __init__(self, raw):
        self.version = raw["version"]
        self.checked = raw["checked"]
        self.sets = raw["sets"]

    def normalize(self, registry):
        for card in self.sets:
            ref = card["reference"]
            if (
                not ref["url"].startswith("https://")
                or not ref["title"]
                or not card["basis"]
            ):
                raise QualityError("missing_factual_or_editorial_provenance")
            family, part = card["family"], card["part"]
            source_id = f"supernova:{family}:{part}"
            source = dict(
                id=source_id,
                version=self.version,
                snapshotDate=self.checked,
                url=ref["url"],
                attribution=ref["title"],
                license="Independently authored factual selection. Source page, images and prose are not redistributed.",
                scope=card["prompt"],
                files=[],
            )
            rows, seen = [], set()
            # A title/person/team can qualify for multiple questions without becoming multiple discoveries.
            kind = {
                "Literature": "shakespeare-play",
                "Cinema": "academy-film",
            }.get(card["category"], family.split(".")[0] + "-" + family.split(".")[1])
            if family == "astronomy.satellite-family":
                kind = "natural-satellite"
            if family == "history.organisation-founders":
                kind = "country"
            if family == "astronomy.apollo-mission":
                kind = "apollo-mission"
            for band, group in enumerate(card["groups"], start=1):
                for raw in group:
                    name, *aliases = raw.split("|")
                    identifier = f"{kind}:{slug(name)}"
                    if kind == "country":
                        match = next(
                            (
                                e
                                for e in registry.values()
                                if e["type"] == "country"
                                and normalize(e["name"]) == normalize(name)
                            ),
                            None,
                        )
                        if not match:
                            raise QualityError(f"unknown_country:{name}")
                        identifier = match["id"]
                    if identifier in seen:
                        raise QualityError(f"duplicate_membership:{identifier}")
                    seen.add(identifier)
                    fact = f"{name} is in the referenced set for this question."
                    normalized = entity(
                        identifier,
                        name,
                        kind,
                        card["category"],
                        {"membership": part, "salienceBand": band},
                        aliases,
                        source,
                    )
                    normalized["description"] = fact
                    rows.append(normalized)
            yield card, source, rows


def compile_expansion():
    base = json.loads((ROOT / BASE).read_text())
    expected = (ROOT / "data/bundles/content-2.sha256").read_text().strip()
    if (
        base["checksum"] != expected
        or checksum({k: v for k, v in base.items() if k != "checksum"}) != expected
    ):
        raise QualityError("archived_content_2_changed")
    facts = FactualSetsAdapter(json.loads((ROOT / FACTS).read_text()))
    registry = {e["id"]: deepcopy(e) for e in base["entities"]}
    questions, sources, audit, rejected = [], list(base["sources"]), [], []
    for original in base["questions"]:
        question = deepcopy(original)
        classification = audit_old(question)
        audit.append(
            dict(
                id=question["id"],
                category=question["category"],
                template=question["templateId"],
                **classification,
            )
        )
        question["rarity"] = {
            k: classification[k]
            for k in ("eligible", "reason", "signal", "regionalScope")
        }
        if not classification["eligible"]:
            question["priors"] = dict.fromkeys(question["answerIds"])
            question["priorRationale"] = classification["reason"]
        questions.append(question)
    accepted_families = Counter()
    for card, source, members in facts.normalize(registry):
        family, part = card["family"], card["part"]
        canonical = f"{family}:{part}"
        try:
            template = Template(
                id=family,
                category=card["category"],
                entity_type=members[0]["type"],
                source_id=source["id"],
                parameters={"part": Parameter("string", choices=(part,))},
                prompt=lambda _: card["prompt"],
                predicate=lambda p: dict(op="eq", field="membership", value=p["part"]),
                candidates=lambda _: [{"part": part}],
                difficulty="intermediate",
                rationale="Bounded factual recall with common and specialist answers.",
                minimum=4,
                maximum=24,
            )
            prompt, predicate, answers, ambiguities = validate_candidate(
                template, {"part": part}, members, {source["id"]: source}
            )
            ids = [e["id"] for e in answers]
            if len(card["groups"]) != 3 or any(not group for group in card["groups"]):
                raise QualityError("incomplete_contextual_salience_bands")
            if any(normalize(prompt) == normalize(q["prompt"]) for q in questions):
                raise QualityError("duplicate_prompt")
            reason, other = duplicate_reason(ids, questions)
            if reason:
                raise QualityError(f"{reason}:{other}")
        except QualityError as error:
            rejected.append({"id": canonical, "reason": str(error)})
            continue
        sources.append(source)
        accepted_families[family] += 1
        for answer in answers:
            canonical_entity = deepcopy(answer)
            canonical_entity["attributes"] = {}
            existing = registry.setdefault(answer["id"], canonical_entity)
            existing["sourceIds"] = sorted(set(existing["sourceIds"] + [source["id"]]))
        questions.append(
            dict(
                id=canonical,
                category=card["category"],
                prompt=prompt,
                hint="Enter one name or an accepted spelling.",
                source=dict(
                    url=source["url"],
                    title=source["attribution"],
                    verified=source["snapshotDate"],
                    license=source["license"],
                ),
                sourceIds=[source["id"]],
                answerIds=ids,
                aliasOverrides={e["id"]: e["aliases"] for e in answers},
                priors={e["id"]: e["attributes"]["salienceBand"] for e in answers},
                priorRationale=card["basis"],
                validity="Complete bounded membership recorded in the factual snapshot.",
                difficulty="intermediate",
                difficultyModel="heuristic-1",
                difficultyRationale=template.rationale,
                templateId=family,
                templateVersion=1,
                parameters={"part": part},
                predicate=predicate,
                coverage=source["scope"],
                reviewStatus="source-checked-awaiting-independent-human-review",
                validationVersion=2,
                ambiguities=ambiguities,
                rarity=dict(
                    eligible=True,
                    reason=card["basis"],
                    signal="question-editorial-v1",
                    regionalScope="English-language editorial hypothesis; no regional calibration",
                ),
            )
        )
    questions.sort(key=lambda q: q["id"])
    eligible = [q for q in questions if q["rarity"]["eligible"]]
    by_category = Counter(q["category"] for q in eligible)
    if len(eligible) < 7 or max(by_category.values()) * 4 > len(eligible):
        raise QualityError(f"flagship_pool_balance:{dict(by_category)}")
    manifest = dict(
        questionCount=len(questions),
        entityCount=len(registry),
        categoryCounts=dict(Counter(q["category"] for q in questions)),
        templateCounts=dict(Counter(q["templateId"] for q in questions)),
        flagshipCount=len(eligible),
        practiceCount=len(questions) - len(eligible),
        flagshipCategories=dict(by_category),
        newTemplateCounts=dict(accepted_families),
        originalChecksum=expected,
        sourceChecksums={str(FACTS): checksum(json.loads((ROOT / FACTS).read_text()))},
        newRejections=rejected,
        editorialReview="Independent playtesting and factual acceptance pending.",
    )
    result = dict(
        version="content-3",
        schemaVersion=2,
        scoringVersion="editorial-1",
        compositionVersion="composition-3",
        rulesetVersion="knowledge-3",
        questions=questions,
        entities=sorted(registry.values(), key=lambda e: e["id"]),
        legacyEntityMap=base["legacyEntityMap"],
        sources=sources,
        manifest=manifest,
    )
    result["checksum"] = checksum(result)
    return result, dict(audited=len(audit), original=audit, rejected=rejected)


def review(bundle):
    index = {e["id"]: e for e in bundle["entities"]}
    lines = [
        "# SUPERNOVA content and salience review",
        "",
        "Source facts have been checked. Independent human acceptance and playtesting are pending.",
        "",
    ]
    for q in bundle["questions"]:
        if not q["rarity"]["eligible"]:
            continue
        lines += [
            f"## {q['prompt']}",
            "",
            f"[{q['source']['title']}]({q['source']['url']})",
            "",
            q["rarity"]["reason"],
            "",
            "| Accepted answer | Editorial points |",
            "| --- | ---: |",
        ]
        for answer_id in q["answerIds"]:
            lines.append(f"| {index[answer_id]['name']} | {score(answer_id,q)} |")
        lines.append("")
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("operation", choices=["build", "validate"])
    args = parser.parse_args()
    bundle, audit = compile_expansion()
    files = {
        BUNDLE: canonical_json(bundle) + "\n",
        AUDIT: canonical_json(audit) + "\n",
        REVIEW: review(bundle),
    }
    for path, contents in files.items():
        if args.operation == "build":
            (ROOT / path).write_text(contents)
        elif not (ROOT / path).exists() or (ROOT / path).read_text() != contents:
            raise SystemExit(f"Stale SUPERNOVA artifact: {path}")
    print(
        f"SUPERNOVA: {bundle['manifest']['questionCount']} questions, {bundle['manifest']['flagshipCount']} flagship, {len(audit['rejected'])} new candidates rejected."
    )


if __name__ == "__main__":
    main()
