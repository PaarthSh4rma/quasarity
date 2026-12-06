"""Aggregate explicitly shared QUASARITY playtest files on the developer's device."""

import argparse
from collections import Counter
from pathlib import Path
from uuid import UUID
import json

from .adapters import ROOT
from .model import normalize

FEEDBACK = {"rejected-answer", "wording", "ranking", "repetition", "ratings"}
BUNDLES = {
    "content-1": ROOT / "data/bundles/content-1.json",
    **{f"content-{i}": ROOT / f"data/generated/content-{i}.json" for i in range(2, 5)},
}


def aggregate(paths):
    observations = {}
    question_indexes = {}
    for path in paths:
        payload = json.loads(path.read_text())
        if payload.get("schemaVersion") != 1 or not isinstance(
            payload.get("observations"), list
        ):
            raise ValueError(f"{path}: unsupported playtest format")
        for record in payload["observations"]:
            try:
                identifier = str(UUID(record["id"]))
                version = record["contentVersion"]
                question_id = record["questionId"]
                kind = record["kind"]
                note = record["note"].strip()
                if version not in question_indexes:
                    bundle = json.loads(BUNDLES[version].read_text())
                    question_indexes[version] = {q["id"] for q in bundle["questions"]}
                if question_id not in question_indexes[
                    version
                ] or kind not in FEEDBACK | {"first-answer"}:
                    raise ValueError("unknown question or observation")
                if len(note) > 1000:
                    raise ValueError("oversized observation")
                if kind == "ratings":
                    if any(
                        type(record.get(field)) is not int
                        or not 1 <= record[field] <= 5
                        for field in ("enjoyment", "difficulty")
                    ):
                        raise ValueError("ratings must be integers from one to five")
                elif not note or len(note) > (120 if kind == "first-answer" else 1000):
                    raise ValueError("empty or oversized observation")
                record = {
                    "id": identifier,
                    "contentVersion": version,
                    "questionId": question_id,
                    "kind": kind,
                    "note": note,
                    **(
                        {field: record[field] for field in ("enjoyment", "difficulty")}
                        if kind == "ratings"
                        else {}
                    ),
                }
                if identifier in observations and observations[identifier] != record:
                    raise ValueError("conflicting observation with the same identifier")
                observations[identifier] = record
            except (AttributeError, KeyError, TypeError, ValueError) as error:
                raise ValueError(f"{path}: invalid observation: {error}") from error
    rows = [observations[id] for id in sorted(observations)]
    calibration = {}
    timing = {}
    for row in rows:
        key = row["contentVersion"] + "/" + row["questionId"]
        if row["kind"] == "first-answer":
            calibration.setdefault(key, Counter())[normalize(row["note"])] += 1
        elif row["kind"] == "ratings":
            timing.setdefault(key, []).append(
                {field: row[field] for field in ("enjoyment", "difficulty")}
            )
    return {
        "schemaVersion": 1,
        "counts": dict(Counter(row["kind"] for row in rows)),
        "firstAnswersByQuestion": {k: dict(v) for k, v in calibration.items()},
        "ratingsByQuestion": timing,
        "observations": rows,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", type=Path, nargs="+")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    try:
        payload = aggregate(args.files)
    except (OSError, ValueError) as error:
        raise SystemExit(str(error)) from error
    if args.output:
        with args.output.open("x") as output:
            json.dump(payload, output, ensure_ascii=False, indent=2)
            output.write("\n")
    print(json.dumps(payload["counts"], indent=2))


if __name__ == "__main__":
    main()
