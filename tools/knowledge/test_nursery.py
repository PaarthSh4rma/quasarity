import io
import json
from pathlib import Path

from .adapters import ROOT
from .familiarity import Client, MONTHS, identity, monthly_views
from .model import checksum
from .nursery import compile_nursery, contextual_override
from .playtest import aggregate


def test_cached_wikimedia_request_preserves_source_and_checksum(tmp_path):
    urls = []

    def opener(request, timeout):
        urls.append((request.full_url, timeout, request.get_header("User-agent")))
        return io.StringIO('{"test": 1}')

    client = Client(tmp_path, opener=opener, interval=0)
    endpoint = "https://en.wikipedia.org/w/api.php"
    result = client.request(endpoint)
    assert Client(tmp_path, opener=opener).request(endpoint) == result
    assert result["url"] == endpoint
    assert result["checksum"] == checksum({"test": 1})
    assert len(urls) == 1
    assert "QuasarityFamiliarity/" in urls[0][2]


def test_identity_uses_matching_sitelink_and_country_code():
    page = {"title": "Spain", "pageprops": {"wikibase_item": "Q29"}}
    entity = {
        "id": "Q29",
        "sitelinks": {"enwiki": {"title": "Spain"}},
        "claims": {"P298": [{"mainsnak": {"datavalue": {"value": "ESP"}}}]},
    }
    assert identity(page, entity, "country:ESP") == ("Q29", "Spain")
    assert identity(page, entity, "country:FRA") is None
    assert identity(page, entity, "country:ESP", "Madrid") is not None
    assert identity(page, entity, "other:spain", "Madrid") is None
    page["pageprops"]["disambiguation"] = ""
    assert identity(page, entity, "country:ESP") is None


def test_missing_traffic_differs_from_complete_observed_zero():
    items = [
        {
            "article": "Example_article",
            "project": "en.wikipedia",
            "timestamp": month,
            "access": "all-access",
            "agent": "user",
            "granularity": "monthly",
            "views": 0,
        }
        for month in MONTHS
    ]
    assert monthly_views({"payload": {"items": items}}, "Example article") == [0] * 12
    assert monthly_views({"payload": {"items": items[1:]}}, "Example article") is None
    assert (
        monthly_views({"payload": {"items": [*items, items[-1]]}}, "Example article")
        is None
    )


def test_contextual_anchors_bound_rank_and_never_award_raw_minimum_the_top_band():
    question = {"answerIds": list("abcdef")}
    observations = {
        **{
            id: {"status": "observed", "monthly": [v] * 12}
            for id, v in zip("abcde", [100, 80, 25, 5, 1])
        },
        "f": {"status": "unverified-identity"},
    }
    anchors = {"obvious": ["d"], "specialist": ["c"]}
    ranks, measured = contextual_override(question, observations, anchors)
    assert measured == 5
    assert ranks["d"] == 1
    assert ranks["c"] == 3
    assert ranks["e"] == ranks["f"] == 2
    assert (
        contextual_override(question, dict(list(observations.items())[:4]), anchors)[0]
        is None
    )


def test_pack_compilation_and_archive_integrity():
    bundle, report = compile_nursery()
    archive = json.loads((ROOT / "data/generated/content-3.json").read_text())
    assert archive["checksum"] == bundle["manifest"]["originalChecksum"]
    assert len(report["recovery"]) == 375
    assert len(report["rankComparison"]) == 28
    assert set(bundle["manifest"]["newPackCounts"]) == {
        "Planet Earth",
        "The Cosmos",
        "Civilisation",
        "The Beautiful Game",
        "The Gentleman’s Game",
        "Science and Technology",
        "Arts and Stories",
        "The Living World",
    }
    assert len({q["id"] for q in bundle["questions"]}) == len(bundle["questions"])
    assert all(
        q["sourceIds"] and q["source"]["verified"]
        for q in bundle["questions"]
        if q.get("pack")
    )
    assert all(
        len(q["answerIds"]) >= 6 or q.get("smallSetJustification")
        for q in bundle["questions"]
        if q.get("pack")
    )
    for q in bundle["questions"]:
        if q.get("pack") or q["rarity"]["signal"] == "familiarity-context-v1":
            assert set(q["answerIds"]) == set(q["priors"])
            assert set(q["priors"].values()) == {1, 2, 3}


def test_playtest_import_deduplicates_and_separates_calibration(tmp_path):
    p = tmp_path / "volunteer.json"
    context = {"contentVersion": "content-3", "questionId": "rhino-species"}
    first = {
        **context,
        "id": "383c9e43-aa76-416d-a9d9-557079bf37ef",
        "kind": "first-answer",
        "note": "White rhinoceros",
    }
    rating = {
        **context,
        "id": "a03ff2c8-e779-4bb5-b4a3-858660ee34ee",
        "kind": "ratings",
        "note": "",
        "enjoyment": 4,
        "difficulty": 3,
    }
    p.write_text(json.dumps({"schemaVersion": 1, "observations": [first, rating]}))
    output = aggregate([p, p])
    assert output["counts"] == {"first-answer": 1, "ratings": 1}
    assert output["firstAnswersByQuestion"] == {
        "content-3/rhino-species": {"white rhinoceros": 1}
    }
    assert output["ratingsByQuestion"] == {
        "content-3/rhino-species": [{"enjoyment": 4, "difficulty": 3}]
    }
