"""Internal knowledge inspector. Every normal command is offline."""

import argparse
import json
from pathlib import Path
from .adapters import ROOT, load_entities
from .compiler import compile_bundle, write_artifacts, validate_candidate
from .model import canonical_json, checksum
from .review import human_review, score
from .templates import catalog


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("build")
    sub.add_parser("validate")
    sub.add_parser("summary")
    sub.add_parser("duplicates")
    sub.add_parser("review")
    p = sub.add_parser("entity")
    p.add_argument("id")
    p = sub.add_parser("questions")
    p.add_argument("--category")
    p.add_argument("--template")
    p = sub.add_parser("question")
    p.add_argument("id")
    p = sub.add_parser("why")
    p.add_argument("question_id")
    p.add_argument("entity_id")
    p = sub.add_parser("rejected")
    p.add_argument("--reason")
    p.add_argument("--limit", type=int, default=20)
    p = sub.add_parser("reproduce")
    p.add_argument("template")
    p.add_argument("--parameters", required=True)
    args = parser.parse_args()
    if args.command == "build":
        b = write_artifacts()
        (ROOT / "docs/review/ignition-sample.md").write_text(human_review(b) + "\n")
        print(canonical_json(b["manifest"]))
        return
    b = json.loads((ROOT / "data/generated/content-2.json").read_text())
    entities = {e["id"]: e for e in b["entities"]}
    questions = {q["id"]: q for q in b["questions"]}
    if args.command == "validate":
        rebuilt, rejections, templates = compile_bundle()
        for path, value in [
            ("data/generated/content-2.json", rebuilt),
            ("data/generated/rejections.json", rejections),
            ("data/generated/templates.json", templates),
            ("data/manifests/content-2.json", rebuilt["manifest"]),
        ]:
            if (ROOT / path).read_text() != canonical_json(value) + "\n":
                raise SystemExit("Stale or nondeterministic artifact: " + path)
        if (ROOT / "docs/review/ignition-sample.md").read_text() != human_review(
            rebuilt
        ) + "\n":
            raise SystemExit("Stale human review package")
        print(
            f"PASS: {len(b['questions'])} questions; {b['manifest']['activeGeneratedTemplateCount']} active generated templates; checksum {b['checksum']}"
        )
    elif args.command == "summary":
        print(json.dumps(b["manifest"], indent=2))
    elif args.command == "entity":
        print(json.dumps(entities[args.id], ensure_ascii=False, indent=2))
    elif args.command == "questions":
        for q in b["questions"]:
            if (not args.category or q["category"] == args.category) and (
                not args.template or q["templateId"] == args.template
            ):
                print(q["id"] + "\t" + q["prompt"])
    elif args.command == "question":
        q = questions[args.id]
        print(
            json.dumps(
                q
                | {
                    "rankedAnswers": [
                        dict(id=id, name=entities[id]["name"], score=score(id, q))
                        for id in sorted(q["answerIds"], key=lambda id: -score(id, q))
                    ]
                },
                ensure_ascii=False,
                indent=2,
            )
        )
    elif args.command == "why":
        q = questions[args.question_id]
        e = entities[args.entity_id]
        print(
            json.dumps(
                dict(
                    valid=e["id"] in q["answerIds"],
                    entity=e,
                    predicate=q["predicate"],
                    scope=q.get("scope"),
                    parameters=q["parameters"],
                    coverage=q["coverage"],
                    provenance=[s for s in b["sources"] if s["id"] in q["sourceIds"]],
                ),
                ensure_ascii=False,
                indent=2,
            )
        )
    elif args.command == "rejected":
        r = json.loads((ROOT / "data/generated/rejections.json").read_text())[
            "rejections"
        ]
        print(
            json.dumps(
                [x for x in r if not args.reason or x["reason"] == args.reason][
                    : args.limit
                ],
                indent=2,
            )
        )
    elif args.command == "duplicates":
        signatures = {}
        duplicates = []
        for q in b["questions"]:
            sig = checksum(sorted(q["answerIds"]))
            if sig in signatures:
                duplicates.append([signatures[sig], q["id"]])
            signatures[sig] = q["id"]
        print(
            json.dumps(
                dict(
                    exactSurvivors=duplicates,
                    rejected=b["manifest"]["rejectionReasons"],
                    nearThreshold=b["manifest"]["nearDuplicateThreshold"],
                ),
                indent=2,
            )
        )
    elif args.command == "review":
        print(human_review(b))
    elif args.command == "reproduce":
        params = json.loads(args.parameters)
        all_entities, sources = load_entities()
        t = next(t for t in catalog(all_entities) if t.id == args.template)
        prompt, predicate, answers, ambiguities = validate_candidate(
            t, params, [e for e in all_entities if e["type"] == t.entity_type], sources
        )
        print(
            json.dumps(
                dict(
                    prompt=prompt,
                    parameters=params,
                    predicate=predicate,
                    answerIds=[a["id"] for a in answers],
                    answers=[a["name"] for a in answers],
                    ambiguities=ambiguities,
                ),
                ensure_ascii=False,
                indent=2,
            )
        )


if __name__ == "__main__":
    main()
