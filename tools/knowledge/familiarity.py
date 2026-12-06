"""Acquire bounded Wikimedia identity and attention evidence for offline review."""

import argparse
from collections import Counter
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from hashlib import sha256
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from time import monotonic, sleep
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from .adapters import ROOT
from .model import canonical_json, checksum

MONTHS = ["2025120100", *(f"2026{month:02d}0100" for month in range(1, 12))]
WIKI = "https://en.wikipedia.org/w/api.php"
WIKIDATA_ENTITY = "https://www.wikidata.org/wiki/Special:EntityData"
PAGEVIEWS = "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article"
INPUT = ROOT / "data/curated/nursery-articles.json"
SNAPSHOT = ROOT / "data/snapshots/nursery-familiarity.json"
USER_AGENT = "QuasarityFamiliarity/0.2.2 (https://github.com/PaarthSh4rma/quasarity)"
DISAMBIGUATION = "Q4167410"


def write_json(path, data):
    with NamedTemporaryFile(
        mode="w", encoding="utf-8", dir=path.parent, delete=False
    ) as file:
        temporary = Path(file.name)
        file.write(canonical_json(data) + "\n")
    try:
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)


class Client:
    def __init__(self, cache, opener=urlopen, interval=0.55):
        self.cache = cache
        cache.mkdir(parents=True, exist_ok=True)
        self.opener = opener
        self.interval = interval
        self.last_request = float("-inf")

    def request(self, url):
        key = sha256(url.encode()).hexdigest()
        path = self.cache / f"{key}.json"
        if path.exists():
            record = json.loads(path.read_text())
            if record["url"] != url or record["checksum"] != checksum(
                record["payload"]
            ):
                raise ValueError(f"Corrupt familiarity cache: {path}")
            return record
        for attempt in range(3):
            sleep(max(0, self.interval - (monotonic() - self.last_request)))
            self.last_request = monotonic()
            try:
                request = Request(
                    url,
                    headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
                )
                with self.opener(request, timeout=12) as response:
                    payload = json.load(response)
                if "error" in payload:
                    if payload["error"]["code"] in ("maxlag", "ratelimited"):
                        sleep(5 * 2**attempt)
                        continue
                    raise ValueError(f"API error: {payload['error']['code']}")
                record = {
                    "url": url,
                    "retrievedAt": datetime.now(timezone.utc).isoformat(
                        timespec="seconds"
                    ),
                    "checksum": checksum(payload),
                    "payload": payload,
                }
                write_json(path, record)
                return record
            except HTTPError as error:
                if error.code == 404:
                    return None
                if error.code not in (429, 500, 502, 503, 504) or attempt == 2:
                    raise
                delay = error.headers.get("Retry-After")
                if delay and delay.isdecimal():
                    wait = int(delay)
                elif delay:
                    wait = (
                        parsedate_to_datetime(delay) - datetime.now(timezone.utc)
                    ).total_seconds()
                else:
                    wait = 5 * 2**attempt
                if wait > 60:
                    raise
                sleep(max(0, wait))
            except (TimeoutError, URLError):
                if attempt == 2:
                    raise
                sleep(5 * 2**attempt)
        raise ValueError("Wikimedia API remained rate-limited")


def claims(entity, prop):
    return [
        claim["mainsnak"]["datavalue"]["value"]
        for claim in entity.get("claims", {}).get(prop, [])
        if "datavalue" in claim["mainsnak"] and claim.get("rank") != "deprecated"
    ]


def identity(page, entity, canonical_id, approved_title=None):
    props = page.get("pageprops", {})
    qid = props.get("wikibase_item", "")
    title = page["title"]
    if (
        not re.fullmatch(r"Q[1-9]\d*", qid)
        or "disambiguation" in props
        or entity.get("id") != qid
        or entity.get("sitelinks", {}).get("enwiki", {}).get("title") != title
        or any(value.get("id") == DISAMBIGUATION for value in claims(entity, "P31"))
    ):
        return None
    if canonical_id.startswith("country:"):
        if canonical_id.split(":")[1] not in claims(entity, "P298"):
            return None
    elif canonical_id.startswith("element:"):
        number = canonical_id.split(":")[1]
        if f"+{number}" not in [value["amount"] for value in claims(entity, "P1086")]:
            return None
    elif approved_title != title:
        return None
    return qid, title


def monthly_views(record, title):
    items = record["payload"].get("items", [])
    if any(
        item.get("article", "").replace("_", " ") != title
        or item.get("project") not in ("en.wikipedia", "en.wikipedia.org")
        or item.get("access") != "all-access"
        or item.get("agent") != "user"
        or item.get("granularity") != "monthly"
        or type(item.get("views")) is not int
        or item["views"] < 0
        for item in items
    ):
        return None
    counts = {item["timestamp"]: item["views"] for item in items}
    if len(items) != len(counts) or sorted(counts) != MONTHS:
        return None
    return [counts[month] for month in MONTHS]


def provenance(record):
    return {key: record[key] for key in ("url", "retrievedAt", "checksum")}


def api(client, base, **params):
    return client.request(
        base + "?" + urlencode(dict(format="json", maxlag=5, **params))
    )


def resolve(client, batch):
    titles = list(dict.fromkeys(title for _, title, _ in batch))
    wiki = api(
        client,
        WIKI,
        action="query",
        prop="pageprops",
        ppprop="wikibase_item|disambiguation",
        titles="|".join(titles),
        redirects=1,
        formatversion=2,
    )
    query = wiki["payload"]["query"]
    converts = {row["from"]: row["to"] for row in query.get("normalized", [])}
    redirects = {
        row["from"]: row["to"]
        for row in query.get("redirects", [])
        if "tofragment" not in row
    }
    pages = {page["title"]: page for page in query.get("pages", [])}
    for canonical_id, requested_title, approved_title in batch:
        title = converts.get(requested_title, requested_title)
        page = pages.get(redirects.get(title, title), {})
        props = page.get("pageprops", {})
        qid = props.get("wikibase_item", "")
        evidence = [provenance(wiki)]
        verified = None
        if re.fullmatch(r"Q[1-9]\d*", qid) and "disambiguation" not in props:
            # Point lookup through EntityData does not depend on the lagging query service.
            record = client.request(f"{WIKIDATA_ENTITY}/{qid}.json")
            if record:
                evidence.append(provenance(record))
                verified = identity(
                    page,
                    record["payload"]["entities"].get(qid, {}),
                    canonical_id,
                    approved_title,
                )
        yield canonical_id, requested_title, verified, evidence


def acquire(client, targets, checkpoint=lambda _: None):
    observations = {}
    for offset in range(0, len(targets), 15):
        for canonical_id, requested_title, verified, mapping in resolve(
            client, targets[offset : offset + 15]
        ):
            result = {
                "requestedTitle": requested_title,
                "identityRequests": mapping,
                "status": "unverified-identity",
            }
            observations[canonical_id] = result
            if verified is None:
                continue
            qid, title = verified
            result.update(qid=qid, title=title)
            path = quote(title.replace(" ", "_"), safe="")
            url = f"{PAGEVIEWS}/en.wikipedia/all-access/user/{path}/monthly/{MONTHS[0]}/{MONTHS[-1]}"
            record = client.request(url)
            if record is None:
                result.update(status="article-traffic-missing", request=url)
                continue
            views = monthly_views(record, title)
            result.update(
                status="observed" if views is not None else "inconsistent-months",
                request=provenance(record),
            )
            if views is not None:
                result["monthly"] = views
        checkpoint(observations)
        print(
            f"Processed {len(observations)}/{len(targets)} article identities",
            flush=True,
        )
    return observations


def targets():
    mapping = json.loads(INPUT.read_text())
    raw = json.loads((ROOT / "data/generated/content-3.json").read_text())
    result = []
    for e in raw["entities"]:
        eid = e["id"]
        if eid in mapping["reviewedTitles"]:
            title = mapping["reviewedTitles"][eid]
            result.append((eid, title, title))
        elif e["type"] in ("country", "element"):
            title = mapping["titleCorrections"].get(eid, e["name"])
            result.append((eid, title, None))
    return sorted(
        result,
        key=lambda entry: (
            (
                0
                if entry[0].startswith("country:")
                else 1 if entry[0].startswith("element:") else 2
            ),
            entry[0],
        ),
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=ROOT / ".cache/nursery")
    parser.add_argument("--output", type=Path, default=SNAPSHOT)
    parser.add_argument(
        "--limit",
        type=int,
        help="Limit the explicit acquisition to the first N targets",
    )
    args = parser.parse_args()
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be positive")
    selected = targets()[: args.limit]
    mapping_checksum = checksum(json.loads(INPUT.read_text()))

    partial = args.output.with_suffix(".partial")

    def checkpoint(observations):
        raw = {
            "months": MONTHS,
            "observations": observations,
            "mappingChecksum": mapping_checksum,
        }
        write_json(partial, dict(raw, checksum=checksum(raw)))

    observations = acquire(Client(args.cache), selected, checkpoint)
    partial.replace(args.output)
    print(dict(Counter(value["status"] for value in observations.values())))


if __name__ == "__main__":
    main()
