"""Explicit network acquisition of checksum-locked sources; never called by normal builds."""

import argparse
import hashlib
import json
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]


def acquire(source_id):
    sources = json.loads((ROOT / "data/sources.lock.json").read_text())["sources"]
    source = next((s for s in sources if s["id"] == source_id), None)
    if not source:
        raise ValueError(
            "Unknown source; review licensing and add a locked manifest first"
        )
    for file in source["files"]:
        if urlparse(file["url"]).hostname != "raw.githubusercontent.com":
            raise ValueError("Unapproved acquisition host")
        request = urllib.request.Request(
            file["url"], headers={"User-Agent": "OUTLIER-knowledge-engine/0.2"}
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            data = response.read(10_000_001)
        if len(data) > 10_000_000 or hashlib.sha256(data).hexdigest() != file["sha256"]:
            raise ValueError("Snapshot checksum mismatch; existing file preserved")
        target = (ROOT / file["path"]).resolve()
        if not target.is_relative_to(ROOT):
            raise ValueError("Unsafe snapshot path")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    print(f'Acquired exact permitted snapshot: {source_id} {source["version"]}')


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", choices=["countries", "elements"])
    args = parser.parse_args()
    acquire(args.source)
