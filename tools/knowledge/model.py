"""Portable contracts and fail-closed predicate execution."""

from __future__ import annotations
import hashlib
import json
import re
import unicodedata
from dataclasses import dataclass, field
from typing import Any

RULESET = "knowledge-2"
BUILD_DATE = "2026-12-06"


def canonical_json(value: Any) -> str:
    return json.dumps(
        value,
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
        allow_nan=False,
    )


def checksum(value: Any) -> str:
    return hashlib.sha256(canonical_json(value).encode()).hexdigest()


def normalize(text: str) -> str:
    text = "".join(
        c
        for c in unicodedata.normalize("NFKD", text).lower()
        if not unicodedata.combining(c)
    )
    text = re.sub(r"[’']", "", text)
    text = re.sub(r"[-‐‑–—.,!?;:]", " ", text)
    return " ".join(text.split())


class QualityError(ValueError):
    pass


def evaluate(predicate: dict, entity: dict) -> bool:
    """No missing attribute is ever treated as an invented value or a false fact."""
    op = predicate.get("op")
    if op in ("all", "any"):
        values = [evaluate(p, entity) for p in predicate["args"]]
        return all(values) if op == "all" else any(values)
    if op == "not":
        return not evaluate(predicate["arg"], entity)
    field = predicate.get("field")
    if field == "name":
        value = entity["name"]
    elif field == "id":
        value = entity["id"]
    elif field in entity["attributes"]:
        value = entity["attributes"][field]
    else:
        raise QualityError(f'missing_attribute:{entity["id"]}:{field}')
    expected = predicate.get("value")
    if op == "eq":
        return type(value) is type(expected) and value == expected
    if op == "in":
        return value in expected
    if op == "contains":
        if not isinstance(value, list):
            raise QualityError("predicate_type:contains")
        return expected in value
    if op == "range":
        if type(value) not in (int, float):
            raise QualityError("predicate_type:range")
        return predicate["min"] <= value <= predicate["max"]
    if op == "prefix":
        return normalize(value).startswith(normalize(expected))
    if op == "suffix":
        return normalize(value).endswith(normalize(expected))
    if op == "mod":
        return value % predicate["modulus"] == expected
    raise QualityError(f"unknown_predicate:{op}")


def fields_used(predicate: dict) -> set[str]:
    if predicate["op"] in ("all", "any"):
        return set().union(*(fields_used(p) for p in predicate["args"]))
    if predicate["op"] == "not":
        return fields_used(predicate["arg"])
    return {predicate["field"]}


@dataclass(frozen=True)
class Parameter:
    kind: str
    minimum: int | None = None
    maximum: int | None = None
    choices: tuple = ()

    def validate(self, value):
        if self.kind == "integer" and type(value) is not int:
            raise QualityError("parameter_type")
        if self.kind == "string" and not isinstance(value, str):
            raise QualityError("parameter_type")
        if self.minimum is not None and value < self.minimum:
            raise QualityError("parameter_range")
        if self.maximum is not None and value > self.maximum:
            raise QualityError("parameter_range")
        if self.choices and value not in self.choices:
            raise QualityError("parameter_choice")


@dataclass
class Template:
    id: str
    category: str
    entity_type: str
    source_id: str
    parameters: dict[str, Parameter]
    prompt: Any
    predicate: Any
    candidates: Any
    difficulty: str
    rationale: str
    minimum: int = 3
    maximum: int = 40
    version: int = 1
    required: tuple[str, ...] = ()
    assumptions: str = ""
    scope: Any = None

    def instantiate(self, params):
        if set(params) != set(self.parameters):
            raise QualityError("parameter_keys")
        for key, spec in self.parameters.items():
            spec.validate(params[key])
        return self.prompt(params), self.predicate(params)

    def metadata(self):
        return dict(
            id=self.id,
            version=self.version,
            category=self.category,
            entityType=self.entity_type,
            sourceId=self.source_id,
            parameters={k: vars(v) for k, v in self.parameters.items()},
            minimum=self.minimum,
            maximum=self.maximum,
            difficulty=self.difficulty,
            difficultyRationale=self.rationale,
            priorStrategy="editorial-context-anchors-or-neutral-v1",
            requiredAttributes=list(self.required),
            scope=self.scope,
            eligibility="All required attributes must exist for every entity in the declared source universe; answer coverage is relative to that universe.",
            assumptions=self.assumptions,
            validation=[
                "parameter-schema",
                "coverage",
                "provenance",
                "size",
                "canonical-uniqueness",
                "aliases",
                "temporal-framing",
                "exact-duplicate",
                "near-answer-set-duplicate",
            ],
        )
