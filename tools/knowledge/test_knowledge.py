import copy
import hashlib
import json
import pytest
from tools.knowledge.adapters import (
    ROOT,
    CountriesAdapter,
    ElementsAdapter,
    IntegersAdapter,
    load_entities,
    source_records,
)
from tools.knowledge.compiler import (
    compile_bundle,
    duplicate_reason,
    validate_candidate,
)
from tools.knowledge.model import QualityError, evaluate, checksum
from tools.knowledge.templates import catalog
from tools.knowledge.review import human_review, score


@pytest.fixture(scope="module")
def compiled():
    return compile_bundle()


@pytest.fixture(scope="module")
def normalized():
    return load_entities()


def test_source_checksums_and_licenses():
    sources = source_records()
    assert sources["countries"]["license"] == "ODbL-1.0"
    assert sources["elements"]["license"] == "MIT"


def test_original_fixture_bytes_remain_unchanged():
    assert (
        hashlib.sha256((ROOT / "data/bundles/content-1.json").read_bytes()).hexdigest()
        == "af45edcf45d54d1aef85724bb60f784637005459d084ce9aac690e3753fb7b14"
    )

    assert (
        (ROOT / "data/bundles/content-1.json").read_bytes()
        == (ROOT / "data/curated/questions.json").read_bytes()
        == (ROOT / "data/generated/questions.json").read_bytes()
    )


def test_country_identity_and_source_defect_handling(normalized):
    entities, _ = normalized
    countries = [e for e in entities if e["type"] == "country"]
    assert len(countries) == 193
    assert "country:VAT" not in {e["id"] for e in countries}
    assert (
        next(e for e in countries if e["id"] == "country:LKA")["attributes"][
            "borderTargetEligible"
        ]
        is False
    )
    assert (
        next(e for e in countries if e["id"] == "country:FRA")["attributes"][
            "borderTargetEligible"
        ]
        is False
    )


def test_element_layout_rows_not_iupac_groups(normalized):
    entities, _ = normalized
    elements = [e for e in entities if e["type"] == "element"]
    assert len(elements) == 118
    assert all(
        e["attributes"]["group"] is None
        for e in elements
        if e["attributes"]["series"] != "neither"
    )
    assert all(
        e["attributes"]["group"] is None or 1 <= e["attributes"]["group"] <= 18
        for e in elements
    )


def test_country_ids_survive_input_order_and_name_change(normalized):
    raw = json.loads((ROOT / "data/snapshots/countries.json").read_text())
    source = normalized[1]["countries"]
    a = CountriesAdapter().normalize(raw, source)
    raw.reverse()
    next(r for r in raw if r["cca3"] == "DEU")["name"][
        "official"
    ] = "Federal Republic of Germany"
    b = CountriesAdapter().normalize(raw, source)
    assert {e["id"] for e in a} == {e["id"] for e in b}


@pytest.mark.parametrize(
    "adapter,path,field",
    [
        (CountriesAdapter(), "countries", "cca3"),
        (ElementsAdapter(), "elements", "number"),
    ],
)
def test_missing_identity_rejected(adapter, path, field):
    raw = json.loads((ROOT / f"data/snapshots/{path}.json").read_text())
    r = raw[0] if isinstance(raw, list) else next(iter(raw.values()))
    del r[field]
    with pytest.raises(QualityError):
        adapter.validate_structure(raw)


def test_unresolved_country_relationship_rejected():
    raw = json.loads((ROOT / "data/snapshots/countries.json").read_text())
    raw[0]["borders"].append("ZZZ")
    with pytest.raises(QualityError):
        CountriesAdapter().validate_structure(raw)


def test_atomic_number_coverage_rejected():
    raw = json.loads((ROOT / "data/snapshots/elements.json").read_text())
    raw.pop("h")
    with pytest.raises(QualityError):
        ElementsAdapter().validate_structure(raw)


def test_integer_universe_and_exact_predicates(normalized):
    rows = {e["id"]: e for e in normalized[0] if e["type"] == "integer"}
    assert not rows["integer:1"]["attributes"]["prime"]
    assert rows["integer:997"]["attributes"]["prime"]
    assert rows["integer:28"]["attributes"]["perfect"]
    assert rows["integer:36"]["attributes"]["triangular"]
    with pytest.raises(QualityError):
        IntegersAdapter().validate_structure({"lower": 0, "upper": 1000})


def test_composable_predicates_and_missing_fields():
    e = {"id": "test", "name": "Éarth", "attributes": {"v": 12, "tags": ["a"]}}
    assert evaluate(
        {
            "op": "all",
            "args": [
                {"op": "range", "field": "v", "min": 10, "max": 20},
                {"op": "contains", "field": "tags", "value": "a"},
            ],
        },
        e,
    )
    assert evaluate({"op": "prefix", "field": "name", "value": "ea"}, e)
    with pytest.raises(QualityError):
        evaluate(
            {"op": "not", "arg": {"op": "eq", "field": "missing", "value": False}}, e
        )
    with pytest.raises(QualityError):
        evaluate({"op": "unsafe-expression", "field": "v"}, e)


def test_deterministic_builds_and_content_targets(compiled):
    b, _, _ = compiled
    again, _, _ = compile_bundle()
    assert checksum(b) == checksum(again)
    assert len(b["questions"]) >= 300
    assert len(b["manifest"]["categoryCounts"]) >= 8
    assert b["manifest"]["activeGeneratedTemplateCount"] >= 24
    assert {
        q["id"]
        for q in json.loads((ROOT / "data/bundles/content-1.json").read_text())[
            "questions"
        ]
    } <= {q["id"] for q in b["questions"]}


def test_all_accepted_answers_cover_exact_predicate(compiled, normalized):
    b, _, _ = compiled
    ts = {t.id: t for t in catalog(b["entities"])}
    for q in b["questions"]:
        if q["templateId"].startswith("legacy."):
            continue
        t = ts[q["templateId"]]
        universe = [
            e
            for e in b["entities"]
            if e["type"] == t.entity_type and t.source_id in e["sourceIds"]
        ]
        prompt, predicate, answers, ambiguities = validate_candidate(
            t, q["parameters"], universe, normalized[1]
        )
        assert prompt == q["prompt"]
        assert [a["id"] for a in answers] == q["answerIds"]
        assert predicate == q["predicate"]
        assert ambiguities == q["ambiguities"]


def test_no_exact_or_near_duplicate_survivors(compiled):
    accepted = []
    for q in compiled[0]["questions"]:
        assert duplicate_reason(q["answerIds"], accepted)[0] is None
        accepted.append(q)


def test_parameter_and_provenance_fail_closed(normalized):
    entities, sources = normalized
    t = next(t for t in catalog(entities) if t.id == "chem.period")
    universe = [e for e in entities if e["type"] == "element"]
    for params in [{"period": 99}, {"period": "2"}, {"period": 2, "extra": 1}]:
        with pytest.raises(QualityError):
            validate_candidate(t, params, universe, sources)
    broken = copy.deepcopy(universe)
    broken[0]["attributes"].pop("period")
    with pytest.raises(QualityError):
        validate_candidate(t, {"period": 2}, broken, sources)
    broken = copy.deepcopy(universe)
    broken[0]["sourceIds"] = []
    with pytest.raises(QualityError):
        validate_candidate(t, {"period": 2}, broken, sources)


def test_alias_collisions_must_be_explicit(normalized):
    entities, sources = normalized
    t = next(t for t in catalog(entities) if t.id == "chem.period")
    universe = copy.deepcopy([e for e in entities if e["type"] == "element"])
    for e in universe:
        if e["attributes"]["period"] == 2:
            e["aliases"].append("collision")
    with pytest.raises(QualityError, match="alias_collision"):
        validate_candidate(t, {"period": 2}, universe, sources)


def test_reports_and_stratification(compiled):
    b, rejected, _ = compiled
    assert (
        rejected["attempted"] == len(rejected["rejections"]) + len(b["questions"]) - 10
    )
    assert any(r["reason"] == "duplicate_answer_set" for r in rejected["rejections"])
    assert any(
        r["reason"] == "near_duplicate_answer_set" for r in rejected["rejections"]
    )
    review = human_review(b)
    for family in b["manifest"]["templateCounts"]:
        assert "## " + family + "\n" in review
    assert "awaiting independent human" in review


def test_heuristic_difficulty_and_neutral_missing_prior(compiled):
    for q in compiled[0]["questions"]:
        assert q["difficulty"] in ["general", "intermediate", "expert"]
        assert q["difficultyRationale"]
        for id, prior in q["priors"].items():
            if prior is None:
                assert score(id, q) == 60
