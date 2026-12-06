"""Reproducible content build: validate reviewed input and emit a frozen snapshot."""
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/"tools/validation"))
from validate import validate
bundle=json.loads((ROOT/"data/curated/questions.json").read_text())
errors=validate(bundle)
if errors: raise SystemExit("\n".join(errors))
(ROOT/"data/generated/questions.json").write_text(json.dumps(bundle,ensure_ascii=False,indent=2)+"\n")
print("Built content-1 from reviewed local facts; no network ingestion.")
