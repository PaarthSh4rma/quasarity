# Source evaluation and coverage decisions

Status: sources and transformation contracts checked; independent human acceptance of the new question corpus remains pending.

| Candidate | License/terms evidence | Decision |
| --- | --- | --- |
| mledoze/countries | [ODbL 1.0](https://github.com/mledoze/countries/blob/5d15c0ff8c87ef2f1f8e944093522d4b2de2dd5b/LICENSE), source README explicitly describes country/territory scope | Acquire pinned snapshot; retain license and share-alike notices; compile corrected UN-member subset |
| komed3/periodic-table | [MIT license](https://github.com/komed3/periodic-table/blob/9ef4cc259d74d250954ccd675be5b15ad5d1329d/LICENSE); README explicitly extends MIT to its database | Acquire pinned snapshot; use a restricted set of naming/number/period/group facts; no third-party media or summaries |
| Wikidata | [Structured data is CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) | Evaluated, not acquired in this milestone; query completeness, claim qualification and source verification require additional work |
| NASA references | [NASA usage guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/) and original fact references | Retain independently authored original planet facts; no new bulk astronomy dataset with uncertain coverage is introduced |
| Broad scientific/geographic/popularity aggregations | Public visibility alone does not establish redistribution rights or factual completeness | No unverified snapshot, copied proprietary bank or popularity data is bundled |
| Mathematics | No external database acquired; bounded integer facts computed by original predicates | Complete computational coverage over integers 1–1000 for the declared questions; source reference explains the concepts |

## Snapshot identification

Countries: revision 5d15c0ff8c87ef2f1f8e944093522d4b2de2dd5b (2026-11-17). Elements: revision 9ef4cc259d74d250954ccd675be5b15ad5d1329d (2026-11-23). Exact acquisition URLs, SHA-256, sizes and license copies are in data/sources.lock.json. Acquisition date is 2026-12-06; it is not an independent factual review date or a promise of present-day accuracy.

## Found contradictions and conservative handling

- The country source incorrectly marks the Vatican entry as a UN member. The [UN identifies the Holy See as a non-member observer](https://research.un.org/en/unmembers/observers). An explicit documented exclusion produces the 193-member scope; the raw snapshot is never edited.
- LKA lists IND as a border without a reciprocal edge. The contradictory relationship/count is quarantined (unknown in canonical fields, reported observation retained separately), and neither Sri Lanka nor India is a border-question target.
- Country and dependent-territory records do not express a complete sovereign-territory border graph (notably France/French Guiana). Border templates use explicitly framed primary-territory records and conservative European/African/South American targets; France/Brazil/Suriname/Russia/Ukraine and Asian targets are excluded. No claim of exhaustive geopolitical border truth is made.
- The element source's layout groups 19/20 identify the detached series. [IUPAC uses groups 1–18](https://iupac.org/what-we-do/periodic-table-of-elements/). These layout labels become null group values plus bounded lanthanoid/actinoid series. Numeric group questions exclude those series and group 3.
- Physical state lacks a shared temperature/pressure convention, discovery dates may be disputed and block assignments intersect group-3 conventions. These observations are retained as `reported*` metadata and never compiled into factual questions here.
- The source's common-English-name field controls lexical country questions. The question hint discloses that naming convention; an official name/alias may identify an eligible entity without redefining the predicate.
- `Congo` is an intentional domain ambiguity, including when one interpretation is outside a particular eligible set. Full country names and explicit Kinshasa/Brazzaville names resolve it. Historical `Turkey` is source-backed by the [UN name-change record](https://www.un.org/about-us/member-states/turkiye).

Source decisions and curated alias provenance are retained under data/curated. Decisions are an auditable policy log, not a claim that every upstream field is factually accepted. New source versions must re-evaluate these policies.

## Attribution and redistribution

The country-derived compiled database carries ODbL attribution/share-alike notices; element data retains Paul Köhler's MIT notice. The static export offers a Data and attribution page with the complete compiled derivative database and license downloads. Software licensing remains separate. See data/generated/DATABASE-LICENSE.md and data/licenses/.
