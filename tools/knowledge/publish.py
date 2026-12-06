"""Copy data attribution and the derivative database into a local web directory."""

import argparse
from html import escape
from pathlib import Path
import json
import shutil

ROOT = Path(__file__).resolve().parents[2]


def publish(output: Path):
    data = output / "data"
    data.mkdir(parents=True, exist_ok=True)
    for version in ("content-2", "content-3", "content-4"):
        shutil.copyfile(
            ROOT / f"data/generated/{version}.json", data / f"{version}.json"
        )
    for id in ["countries", "elements", "cricsheet"]:
        shutil.copyfile(ROOT / f"data/licenses/{id}.txt", data / f"{id}-LICENSE.txt")
    b = json.loads((ROOT / "data/generated/content-4.json").read_text())
    shutil.copyfile(ROOT / "tools/knowledge/attribution.css", data / "attribution.css")
    text = """<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>QUASARITY · Data and attribution</title><link rel="stylesheet" href="/data/attribution.css">
</head><body><main><nav aria-label="Game navigation"><a href="/">← Return to Launch Control</a></nav>
<header><span>QUASARITY</span><h1>Data and attribution</h1>
<p>Generated content is automatically validated and awaits independent human factual review. All rarity is estimated.</p></header>
<section aria-labelledby="licenses"><h2 id="licenses">Data and licences</h2>
<p>Contains information from <a href="https://github.com/mledoze/countries">mledoze/countries</a>, made available under the <a href="https://opendatacommons.org/licenses/odbl/1.0/">Open Database License (ODbL 1.0)</a>. The compiled derivative database is available under that license; this does not license the application code.</p>
<p>Element data: Paul Köhler, komed3/periodic-table, MIT license. Cricsheet data is distributed under the Open Data Commons Attribution licence. Mathematical facts are independently computed; the original ten question sets retain their source references.</p>
<ul><li><a href="/data/content-4.json">Download the current compiled derivative database</a></li>
<li><a href="/data/content-3.json">Download the archived SUPERNOVA database</a></li>
<li><a href="/data/content-2.json">Download the archived IGNITION database</a></li>
<li><a href="/data/countries-LICENSE.txt">Country database licence</a></li>
<li><a href="/data/elements-LICENSE.txt">Element data copyright and MIT licence</a></li>
<li><a href="/data/cricsheet-LICENSE.txt">Cricsheet ODC-By licence</a></li></ul></section>
<details><summary>Source snapshots and licences</summary><ul>"""
    for source in b["sources"]:
        text += f'<li><a href="{escape(source["url"])}">{escape(source["attribution"])}</a> — {escape(source["version"])} — {escape(source["license"])}</li>'
    text += "</ul></details><p>See the repository review package for coverage decisions, known source defects and reproducible compilation instructions.</p></main></body></html>"
    (output / "data-attribution.html").write_text(text)
    print(
        f"Created local data attribution and licensed database downloads in {output.relative_to(ROOT)}."
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--dev", action="store_true", help="Generate assets for Next.js development"
    )
    args = parser.parse_args()
    publish(ROOT / ("apps/web/public" if args.dev else "apps/web/out"))
