"""Compile permitted snapshots into reproducible, quality-gated playable bundles."""

from __future__ import annotations
import copy
import hashlib
import json
from collections import Counter
from pathlib import Path
from .adapters import ROOT, load_entities
from .model import (
    BUILD_DATE,
    RULESET,
    QualityError,
    canonical_json,
    checksum,
    evaluate,
    fields_used,
    normalize,
)
from .templates import catalog

BUNDLE_VERSION = "content-2"


def legacy_identity(question, answer, entities):
    name = answer["name"]
    if question["id"] == "eec-founders":
        codes = {
            "France": "FRA",
            "Germany": "DEU",
            "Italy": "ITA",
            "Belgium": "BEL",
            "Netherlands": "NLD",
            "Luxembourg": "LUX",
        }
        return "country:" + codes[name]
    if question["id"] == "small-primes":
        return "integer:" + name
    namespaces = {
        "rocky-worlds": "planet",
        "giant-worlds": "planet",
        "si-units": "si-unit",
        "platonic-solids": "solid",
        "safe-http": "http-method",
        "json-types": "json-type",
        "rhino-species": "rhino",
        "bronte-novelists": "author",
    }
    return namespaces[question["id"]] + ":" + normalize(name).replace(" ", "-")


def include_legacy(entities, sources, root=ROOT):
    old = json.loads((root / "data/bundles/content-1.json").read_text())
    index = {e["id"]: e for e in entities}
    mapping = {}
    questions = []
    for q in old["questions"]:
        sid = "legacy:" + q["id"]
        sources[sid] = dict(
            id=sid,
            version="content-1",
            snapshotDate=q["source"]["verified"],
            url=q["source"]["url"],
            license=q["source"]["license"],
            licenseUrl=q["source"]["url"],
            attribution=q["source"]["title"],
            scope="Retained original explicitly authored answer set",
            files=[],
        )
        ids = []
        priors = {}
        alias_overrides = {}
        for answer in q["answers"]:
            id = legacy_identity(q, answer, index)
            mapping[answer["id"]] = id
            ids.append(id)
            priors[id] = answer["prominence"]
            alias_overrides[id] = answer["aliases"]
            if id not in index:
                index[id] = dict(
                    id=id,
                    name=answer["name"],
                    type=answer["type"],
                    category=q["category"],
                    aliases=answer["aliases"],
                    fuzzyAliases=[],
                    attributes=answer["attributes"],
                    relationships=[],
                    description=answer["description"],
                    sourceIds=[sid],
                    datasetVersion="content-1",
                    validAt=BUILD_DATE,
                    reviewStatus="legacy-source-checked-not-independent-human",
                )
            else:
                index[id]["aliases"] = sorted(
                    set([*index[id]["aliases"], *answer["aliases"]])
                )
        questions.append(
            {
                k: copy.deepcopy(v)
                for k, v in q.items()
                if k not in ("answers", "source", "difficulty")
            }
            | dict(
                answerIds=ids,
                priors=priors,
                aliasOverrides=alias_overrides,
                sourceIds=[sid],
                source=q["source"],
                difficulty="general",
                difficultyModel="heuristic-1",
                difficultyRationale="Original general-knowledge slice; not empirically calibrated.",
                templateId="legacy." + q["id"],
                templateVersion=1,
                parameters={},
                predicate={"op": "in", "field": "id", "value": ids},
                coverage="Explicit retained set from content-1; canonical IDs mapped without changing scores.",
                reviewStatus="legacy-source-checked-not-independent-human",
                ambiguities=[],
                validationVersion=2,
            )
        )
    # Explicitly approved typographical corrections; arbitrary one-edit guesses are not creditable.
    typos = {
        "planet:mercury": ["Mercurry"],
        "country:DEU": ["Germaany"],
        "country:LUX": ["Luxemborg"],
        "element:15": ["Phosphoros"],
        "element:13": ["Alumnium"],
    }
    for id, aliases in typos.items():
        if id in index:
            index[id]["fuzzyAliases"] = aliases
    return sorted(index.values(), key=lambda e: e["id"]), questions, mapping


def semantic_signature(ids):
    return tuple(sorted(ids))


def duplicate_reason(ids, accepted):
    current = set(ids)
    for old in accepted:
        previous = set(old["answerIds"])
        if current == previous:
            return "duplicate_answer_set", old["id"]
        intersection = len(current & previous)
        union = len(current | previous)
        if intersection / union >= 0.8 or (
            len(current ^ previous) <= 1 and intersection >= 3
        ):
            return "near_duplicate_answer_set", old["id"]
    return None, None


def validate_candidate(template, params, universe, sources):
    prompt, predicate = template.instantiate(params)
    if not prompt.endswith(".") or "?" in prompt or len(prompt) > 230:
        raise QualityError("wording_gate")
    source = sources[template.source_id]
    if not source.get("license") or not source.get("url") or not source.get("version"):
        raise QualityError("missing_provenance")
    scope = [
        e for e in universe if template.scope is None or evaluate(template.scope, e)
    ]
    required = fields_used(predicate) | set(template.required)
    for e in scope:
        if template.source_id not in e["sourceIds"]:
            raise QualityError("entity_provenance_mismatch")
        if e["validAt"] != source["snapshotDate"]:
            raise QualityError("temporal_mismatch")
        for field in required - {"id", "name"}:
            if e["attributes"].get(field) is None:
                raise QualityError("missing_attribute:" + field)
    answers = [e for e in scope if evaluate(predicate, e)]
    ids = [e["id"] for e in answers]
    if len(ids) < template.minimum:
        raise QualityError("answer_set_too_small")
    if len(ids) > template.maximum:
        raise QualityError("answer_set_too_large")
    if len(set(ids)) != len(ids):
        raise QualityError("canonical_answer_collision")
    aliases = {}
    ambiguities = []
    for e in universe:
        for alias in [e["name"], *e["aliases"]]:
            aliases.setdefault(normalize(alias), set()).add(e["id"])
    for alias, candidates in aliases.items():
        if len(candidates) > 1 and any(id in ids for id in candidates):
            if alias != "congo" or candidates != {"country:COG", "country:COD"}:
                raise QualityError("unintentional_alias_collision:" + alias)
            ambiguities.append(
                dict(
                    alias=alias,
                    entityIds=sorted(candidates),
                    policy="Ask for a disambiguated country name; original deadline continues.",
                )
            )
    if (
        template.difficulty not in ("general", "intermediate", "expert")
        or not template.rationale
    ):
        raise QualityError("difficulty_metadata")
    return prompt, predicate, answers, ambiguities


def compile_bundle(root=ROOT):
    entities, sources = load_entities(root)
    entity_index = {e["id"]: e for e in entities}
    for entry in json.loads((root / "data/curated/alias-overrides.json").read_text())[
        "entries"
    ]:
        if entry["id"] not in entity_index or not entry.get("source"):
            raise QualityError("alias_override_provenance")
        e = entity_index[entry["id"]]
        e["aliases"] = sorted(set([*e["aliases"], *entry["aliases"]]))
    entities, accepted, mapping = include_legacy(entities, sources, root)
    templates = catalog(entities)
    anchors = json.loads((root / "data/curated/rarity-anchors.json").read_text())
    rejections = []
    seen_prompts = {normalize(q["prompt"]): q["id"] for q in accepted}
    attempted = 0
    # Registration order is frozen and deterministic; do not sort by corpus output size.
    for t in templates:
        universe = [
            e
            for e in entities
            if e["type"] == t.entity_type and t.source_id in e["sourceIds"]
        ]
        params_list = sorted(t.candidates(universe), key=canonical_json)
        for params in params_list:
            attempted += 1
            qid = (
                t.id
                + ":"
                + checksum(
                    dict(
                        template=t.id,
                        version=t.version,
                        ruleset=RULESET,
                        parameters=params,
                    )
                )[:16]
            )
            rejection = dict(id=qid, templateId=t.id, parameters=params)
            try:
                prompt, predicate, answers, ambiguities = validate_candidate(
                    t, params, universe, sources
                )
                if normalize(prompt) in seen_prompts:
                    raise QualityError("duplicate_prompt")
                reason, related = duplicate_reason([e["id"] for e in answers], accepted)
                if reason:
                    rejections.append(
                        rejection | dict(reason=reason, relatedQuestion=related)
                    )
                    continue
                source = sources[t.source_id]
                prior = {
                    e["id"]: anchors.get(t.entity_type, {}).get(e["id"])
                    for e in answers
                }
                hint = (
                    "Enter an integer; grouped thousands and integral decimals are accepted."
                    if t.entity_type == "integer"
                    else f"Source snapshot: {source['snapshotDate']}. "
                    + (
                        "UN-member entries only. Name constraints use the snapshot's common-English-name field; aliases and ISO codes may identify an eligible country."
                        if t.entity_type == "country"
                        else "Current element name or chemical symbol counts."
                    )
                )
                q = dict(
                    id=qid,
                    category=t.category,
                    prompt=prompt,
                    hint=hint,
                    answerIds=[e["id"] for e in answers],
                    priors=prior,
                    sourceIds=[t.source_id],
                    source=dict(
                        url=source["url"],
                        title=source["attribution"],
                        verified=BUILD_DATE,
                        license=source["license"],
                    ),
                    priorRationale=anchors["strategy"],
                    validity="Complete predicate coverage relative to the declared source snapshot and scope, not a claim of real-world dataset exhaustiveness.",
                    difficulty=t.difficulty,
                    difficultyModel="heuristic-1",
                    difficultyRationale=t.rationale,
                    templateId=t.id,
                    templateVersion=t.version,
                    parameters=params,
                    predicate=predicate,
                    scope=t.scope,
                    coverage=t.assumptions,
                    reviewStatus="automatically-validated-awaiting-human",
                    ambiguities=ambiguities,
                    validationVersion=2,
                )
                accepted.append(q)
                seen_prompts[normalize(prompt)] = qid
            except (QualityError, KeyError, TypeError, ValueError) as error:
                rejections.append(rejection | dict(reason=str(error)))
    accepted.sort(key=lambda q: q["id"])
    extra_inputs = {
        name: hashlib.sha256((root / name).read_bytes()).hexdigest()
        for name in [
            "data/bundles/content-1.json",
            "data/sources.lock.json",
            "data/curated/rarity-anchors.json",
            "data/curated/source-decisions.json",
            "data/curated/alias-overrides.json",
            *[
                f"tools/knowledge/{name}.py"
                for name in ["adapters", "templates", "compiler", "model"]
            ],
        ]
    }
    manifest = dict(
        builderVersion=RULESET,
        builtAt=BUILD_DATE,
        inputs={
            file["path"]: file["sha256"]
            for source in sources.values()
            for file in source["files"]
        },
        sourceDecisionChecksum=checksum(
            json.loads((root / "data/curated/source-decisions.json").read_text())
        ),
        templateVersions={t.id: t.version for t in templates},
        datasetVersions={k: s["version"] for k, s in sources.items()},
        categoryCounts=dict(sorted(Counter(q["category"] for q in accepted).items())),
        templateCounts=dict(sorted(Counter(q["templateId"] for q in accepted).items())),
        difficultyCounts=dict(
            sorted(Counter(q["difficulty"] for q in accepted).items())
        ),
        answerSetDistribution=dict(
            sorted(
                Counter(str(len(q["answerIds"])) for q in accepted).items(),
                key=lambda x: int(x[0]),
            )
        ),
        questionCount=len(accepted),
        entityCount=len(entities),
        registeredTemplateCount=len(templates),
        activeGeneratedTemplateCount=len(
            {
                q["templateId"]
                for q in accepted
                if not q["templateId"].startswith("legacy.")
            }
        ),
        candidateCount=attempted,
        rejectedCount=len(rejections),
        rejectionReasons=dict(sorted(Counter(r["reason"] for r in rejections).items())),
        exactDuplicateSurvivors=0,
        nearDuplicateThreshold=0.8,
        humanAcceptance="Pending independent CTO/product factual review",
    )
    manifest["inputs"].update(extra_inputs)
    bundle = dict(
        version=BUNDLE_VERSION,
        schemaVersion=2,
        scoringVersion="editorial-1",
        compositionVersion="composition-2",
        rulesetVersion=RULESET,
        entities=entities,
        questions=accepted,
        sources=list(sources.values()),
        legacyEntityMap=mapping,
        manifest=manifest,
    )
    bundle["checksum"] = checksum(bundle)
    return (
        bundle,
        dict(version=BUNDLE_VERSION, attempted=attempted, rejections=rejections),
        [t.metadata() for t in templates],
    )


def write_artifacts(root=ROOT):
    bundle, rejections, templates = compile_bundle(root)
    for name, value in [
        ("data/generated/content-2.json", bundle),
        ("data/generated/rejections.json", rejections),
        ("data/generated/templates.json", templates),
        ("data/manifests/content-2.json", bundle["manifest"]),
    ]:
        (root / name).write_text(canonical_json(value) + "\n")
    return bundle
