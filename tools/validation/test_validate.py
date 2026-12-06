import copy
import json
from pathlib import Path
from validate import validate
BUNDLE=json.loads((Path(__file__).resolve().parents[2]/"data/curated/questions.json").read_text())
def test_bundle_passes(): assert validate(BUNDLE)==[]
def test_duplicate_rejected():
    b=copy.deepcopy(BUNDLE);b["questions"].append(b["questions"][0]);assert "duplicate question id" in validate(b)
def test_invalid_prime_predicate():
    b=copy.deepcopy(BUNDLE);q=next(q for q in b["questions"] if q["id"]=="small-primes");q["answers"][0]["name"]="1";assert "prime predicate mismatch" in validate(b)
def test_alias_collision():
    b=copy.deepcopy(BUNDLE);q=b["questions"][0];q["answers"][1]["aliases"].append(q["answers"][0]["name"]);assert any("ambiguous alias" in e for e in validate(b))
def test_missing_source():
    b=copy.deepcopy(BUNDLE);b["questions"][0]["source"]["url"]="";assert "missing HTTPS source" in validate(b)
