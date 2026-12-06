import json

from tools.knowledge.supernova import BASE, compile_expansion
from tools.knowledge.adapters import ROOT
from tools.knowledge.review import score


def test_audits_every_frozen_question_and_builds_identically():
    result, audit = compile_expansion()
    assert (result, audit) == compile_expansion()
    base = json.loads((ROOT / BASE).read_text())
    assert len(audit["original"]) == len(base["questions"])
    assert {q["id"] for q in audit["original"]} == {q["id"] for q in base["questions"]}
    assert result["manifest"]["originalChecksum"] == base["checksum"]


def test_flagship_requires_complete_contextual_estimates_and_provenance():
    result, audit = compile_expansion()
    sources = {source["id"]: source for source in result["sources"]}
    for question in result["questions"]:
        if question["rarity"]["eligible"]:
            assert question["rarity"]["signal"] == "question-editorial-v1"
            assert all(
                sources[source_id]["license"] for source_id in question["sourceIds"]
            )
            assert set(question["priors"]) == set(question["answerIds"])
            values = {score(id, question) for id in question["answerIds"]}
            assert len(values) >= 3 and min(values) == 20 and max(values) == 100
        else:
            assert set(question["priors"].values()) == {None}
    assert len(audit["rejected"]) == 0
