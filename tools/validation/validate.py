"""Validate the authored fact bundle, without fetching or inventing content."""
import json
import math
import unicodedata
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
def normalize(text):
    return " ".join("".join(c for c in unicodedata.normalize("NFKD", text).lower() if not unicodedata.combining(c)).split())
def validate(bundle):
    errors=[]
    ids=set();prompts=set()
    for q in bundle["questions"]:
        if q["id"] in ids: errors.append("duplicate question id")
        ids.add(q["id"])
        prompt=normalize(q["prompt"])
        if prompt in prompts: errors.append("duplicate prompt")
        prompts.add(prompt)
        if not q["source"]["url"].startswith("https://"): errors.append("missing HTTPS source")
        if q["source"]["verified"] != "2026-12-06": errors.append("unexpected review date")
        if len(q["answers"]) < 3: errors.append("answer set too small")
        aliases={};entity_ids=set()
        for a in q["answers"]:
            if a["id"] in entity_ids: errors.append("duplicate entity")
            entity_ids.add(a["id"])
            if not a["description"]: errors.append("missing description")
            rank=a["prominence"]
            if rank is not None and (not isinstance(rank,(int,float)) or not math.isfinite(rank) or rank<=0): errors.append("invalid prior")
            for alias in [a["name"],*a["aliases"]]:
                key=normalize(alias)
                if key in aliases and aliases[key]!=a["id"]: errors.append("ambiguous alias: "+key)
                aliases[key]=a["id"]
        if q["id"]=="small-primes":
            expected={str(n) for n in range(2,20) if all(n%d for d in range(2,math.isqrt(n)+1))}
            if {a["name"] for a in q["answers"]}!=expected: errors.append("prime predicate mismatch")
    if len({q["category"] for q in bundle["questions"]})<7: errors.append("insufficient slice diversity")
    return errors
if __name__=="__main__":
    bundle=json.loads((ROOT/"data/curated/questions.json").read_text())
    errors=validate(bundle)
    if errors: raise SystemExit("\n".join(errors))
    generated=json.loads((ROOT/"data/generated/questions.json").read_text())
    if bundle != generated: raise SystemExit("Generated content is stale; run npm run data:build")
    print(f"Validated {len(bundle['questions'])} questions across {len({q['category'] for q in bundle['questions']})} categories. Factual review remains an editorial responsibility.")
