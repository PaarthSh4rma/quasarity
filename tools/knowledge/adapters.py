"""Adapters never use the network. Acquisition lives in tools/knowledge/acquire.py."""

from __future__ import annotations
import hashlib
import json
import math
from pathlib import Path
from typing import Protocol
from .model import BUILD_DATE, QualityError, normalize

ROOT = Path(__file__).resolve().parents[2]


class DatasetAdapter(Protocol):
    id: str

    def validate_structure(self, raw): ...
    def normalize(self, raw, source): ...


def source_records(root=ROOT):
    lock = json.loads((root / "data/sources.lock.json").read_text())
    result = {}
    for source in lock["sources"]:
        if source["license"] not in ("ODbL-1.0", "MIT"):
            raise QualityError("unapproved_license")
        for file in source["files"]:
            path = (root / file["path"]).resolve()
            if not path.is_relative_to(root.resolve()):
                raise QualityError("unsafe_source_path")
            if hashlib.sha256(path.read_bytes()).hexdigest() != file["sha256"]:
                raise QualityError("source_checksum:" + file["path"])
        if not source["version"] or not source["attribution"]:
            raise QualityError("missing_provenance")
        result[source["id"]] = source
    result["integers"] = dict(
        id="integers",
        version="integer-predicates-1",
        snapshotDate=BUILD_DATE,
        acquiredDate=BUILD_DATE,
        license="Computed mathematical facts; no external database copied",
        licenseUrl="https://mathworld.wolfram.com/Integer.html",
        url="https://mathworld.wolfram.com/Integer.html",
        attribution="OUTLIER integer predicate implementation",
        scope="All integers 1 through 1000, computed locally",
        files=[],
    )
    return result


def entity(id, name, type, category, attrs, aliases, source):
    return dict(
        id=id,
        name=name,
        type=type,
        category=category,
        aliases=sorted(set(a for a in aliases if normalize(a) != normalize(name))),
        fuzzyAliases=[],
        attributes=attrs,
        relationships=[],
        sourceIds=[source["id"]],
        datasetVersion=source["version"],
        validAt=source["snapshotDate"],
        reviewStatus="automatically-validated-awaiting-human",
        description="",
    )


class CountriesAdapter:
    id = "countries"

    def validate_structure(self, raw):
        if not isinstance(raw, list) or not raw:
            raise QualityError("countries_structure")
        seen = set()
        for r in raw:
            if not isinstance(r, dict) or not isinstance(r.get("unMember"), bool):
                raise QualityError("country_member_status")
            if (
                not isinstance(r.get("cca3"), str)
                or len(r["cca3"]) != 3
                or r["cca3"] in seen
            ):
                raise QualityError("country_identity")
            seen.add(r["cca3"])
            if not isinstance(r.get("borders"), list):
                raise QualityError("country_borders_missing")
            if not r.get("name", {}).get("common"):
                raise QualityError("country_name_missing")
        for r in raw:
            if any(b not in seen for b in r["borders"]):
                raise QualityError("unresolved_border")

    def normalize(self, raw, source):
        self.validate_structure(raw)
        members = {r["cca3"] for r in raw if r["unMember"] and r["cca3"] != "VAT"}
        if len(members) != 193:
            raise QualityError("UN_member_scope_changed_requires_review")
        result = []
        for r in raw:
            # Country scope excludes dependent territories and non-member states explicitly.
            if r["cca3"] not in members:
                continue
            for key in (
                "region",
                "subregion",
                "capital",
                "landlocked",
                "altSpellings",
                "cca2",
            ):
                if key not in r:
                    raise QualityError("country_missing:" + key)
            if (
                not isinstance(r["landlocked"], bool)
                or not r["region"]
                or not r["subregion"]
            ):
                raise QualityError("country_incomplete")
            name = r["name"]["common"]
            borders = sorted("country:" + x for x in r["borders"] if x in members)
            attrs = dict(
                commonName=name,
                region=r["region"],
                subregion=r["subregion"],
                landlocked=r["landlocked"],
                borders=borders,
                borderCount=len(borders),
                initial=normalize(name)[0],
                ending=normalize(name)[-1],
                nameLength=sum(c.isalpha() for c in normalize(name)),
                capitalInitial=(
                    normalize(r["capital"][0])[0] if len(r["capital"]) == 1 else ""
                ),
                capitals=r["capital"],
            )
            aliases = [r["name"]["official"], r["cca2"], r["cca3"], *r["altSpellings"]]
            e = entity(
                "country:" + r["cca3"],
                name,
                "country",
                "Geography",
                attrs,
                aliases,
                source,
            )
            attrs["borderTargetEligible"] = (
                r["region"] in ("Europe", "Africa")
                and r["cca3"] not in ("FRA", "RUS", "UKR")
                or r["subregion"] == "South America"
                and r["cca3"] not in ("BRA", "SUR")
            )
            attrs["borderScope"] = (
                "Primary-territory country record; dependent-territory records are not folded into sovereign-state borders."
            )
            if r["cca3"] == "LKA":
                attrs["reportedBorders"] = borders
                attrs["borders"] = None
                attrs["borderCount"] = None
                e["relationships"] = []
            else:
                e["relationships"] = borders
            e["description"] = (
                f"{name} is listed in {r['subregion']} by the country snapshot of {source['snapshotDate']}."
            )
            result.append(e)
        # Shared shorthand must be explicitly ambiguous rather than assigned to one Congo.
        for e in result:
            if e["id"] in ("country:COG", "country:COD"):
                e["aliases"] = sorted(
                    set(
                        [
                            *e["aliases"],
                            e["name"],
                            "Congo",
                            (
                                "Congo-Brazzaville"
                                if e["id"] == "country:COG"
                                else "Congo-Kinshasa"
                            ),
                        ]
                    )
                )
                e["name"] = (
                    "Republic of the Congo"
                    if e["id"] == "country:COG"
                    else "Democratic Republic of the Congo"
                )
        return sorted(result, key=lambda e: e["id"])


class ElementsAdapter:
    id = "elements"

    def validate_structure(self, raw):
        if not isinstance(raw, dict):
            raise QualityError("elements_structure")
        numbers = []
        for symbol, r in raw.items():
            if type(r.get("number")) is not int or not r.get("names", {}).get("en"):
                raise QualityError("element_identity")
            numbers.append(r["number"])
            for key in ("period", "block", "group"):
                if key not in r:
                    raise QualityError("element_missing:" + key)
        if sorted(numbers) != list(range(1, 119)):
            raise QualityError("element_atomic_coverage")

    def normalize(self, raw, source):
        self.validate_structure(raw)
        result = []
        for symbol, r in raw.items():
            name = r["names"]["en"]
            aliases = [symbol.capitalize()]
            if name == "Aluminium":
                aliases.append("Aluminum")
            if name == "Caesium":
                aliases.append("Cesium")
            attrs = dict(
                series=(
                    "lanthanoid"
                    if 57 <= r["number"] <= 71
                    else "actinoid" if 89 <= r["number"] <= 103 else "neither"
                ),
                number=r["number"],
                period=r["period"],
                reportedBlock=r["block"],
                group=r["group"] if 1 <= r["group"] <= 18 else None,
                reportedPhase=r.get("phase"),
                symbol=symbol.capitalize(),
                symbolLength=len(symbol),
                initial=normalize(name)[0],
                nameLength=len(name),
                reportedDiscoveryYear=r.get("discovery", {}).get("value"),
            )
            # Null facts remain null; templates that require them are ineligible.
            e = entity(
                "element:" + str(r["number"]),
                name,
                "element",
                "Chemistry",
                attrs,
                aliases,
                source,
            )
            e["description"] = (
                f"{name} ({symbol.capitalize()}) has atomic number {r['number']} and is listed in period {r['period']}."
            )
            result.append(e)
        return sorted(result, key=lambda e: int(e["attributes"]["number"]))


class IntegersAdapter:
    id = "integers"

    def validate_structure(self, raw):
        if raw != {"lower": 1, "upper": 1000}:
            raise QualityError("integer_universe")

    def normalize(self, raw, source):
        self.validate_structure(raw)
        result = []
        fib = {1, 2}
        a, b = 1, 2
        while b <= 1000:
            fib.add(b)
            a, b = b, a + b
        for n in range(1, 1001):
            divisors = [d for d in range(1, n + 1) if n % d == 0]
            factors = [
                d
                for d in divisors
                if d > 1 and all(d % x for x in range(2, math.isqrt(d) + 1))
            ]
            attrs = dict(
                value=n,
                prime=len(divisors) == 2,
                divisors=divisors,
                primeFactors=factors,
                fibonacci=n in fib,
                square=math.isqrt(n) ** 2 == n,
                cube=any(i**3 == n for i in range(1, 11)),
                triangular=math.isqrt(8 * n + 1) ** 2 == 8 * n + 1,
                pentagonal=any(i * (3 * i - 1) // 2 == n for i in range(1, 30)),
                hexagonal=any(i * (2 * i - 1) == n for i in range(1, 30)),
                perfect=sum(divisors[:-1]) == n,
                palindrome=str(n) == str(n)[::-1],
            )
            e = entity(
                "integer:" + str(n), str(n), "integer", "Mathematics", attrs, [], source
            )
            e["description"] = (
                f"{n} is prime."
                if attrs["prime"]
                else f"The positive divisors of {n} are {', '.join(map(str,divisors))}."
            )
            result.append(e)
        return result


ADAPTERS = [CountriesAdapter(), ElementsAdapter(), IntegersAdapter()]


def load_entities(root=ROOT):
    sources = source_records(root)
    entities = []
    for adapter in ADAPTERS:
        raw = (
            json.loads((root / f"data/snapshots/{adapter.id}.json").read_text())
            if adapter.id != "integers"
            else {"lower": 1, "upper": 1000}
        )
        rows = adapter.normalize(raw, sources[adapter.id])
        entities.extend(rows)
    if len({e["id"] for e in entities}) != len(entities):
        raise QualityError("canonical_id_collision")
    return sorted(entities, key=lambda e: e["id"]), sources
