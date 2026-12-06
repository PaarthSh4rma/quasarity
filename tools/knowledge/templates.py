"""Substantive template families. Predicates and prompts are constructed together."""

from itertools import combinations, product
from .model import Template, Parameter

I = lambda lo, hi: Parameter("integer", lo, hi)
S = lambda: Parameter("string")
E = lambda field, value: dict(op="eq", field=field, value=value)
C = lambda field, value: dict(op="contains", field=field, value=value)
R = lambda field, lo, hi: dict(op="range", field=field, min=lo, max=hi)
A = lambda *args: dict(op="all", args=list(args))


def values(entities, field):
    return sorted(
        {
            e["attributes"][field]
            for e in entities
            if e["attributes"].get(field) is not None
        }
    )


def catalog(entities):
    lookup = {e["id"]: e for e in entities}
    result = []

    def add(
        id,
        category,
        type,
        source,
        params,
        prompt,
        predicate,
        candidates,
        level,
        why,
        **kw,
    ):
        result.append(
            Template(
                id,
                category,
                type,
                source,
                params,
                prompt,
                predicate,
                candidates,
                level,
                why,
                **kw,
            )
        )

    country_note = "UN-member entries only, after the documented Vatican correction. Regional/capital classifications follow the pinned source; this is not an assertion that its geography is an exhaustive sovereign-territory model."

    def geo(
        id,
        params,
        prompt,
        predicate,
        candidates,
        level="general",
        why="A familiar geographical classification.",
        **kw,
    ):
        add(
            id,
            "Geography",
            "country",
            "countries",
            params,
            prompt,
            predicate,
            candidates,
            level,
            why,
            assumptions=country_note,
            **kw,
        )

    geo(
        "geo.region",
        {"region": S()},
        lambda p: f"Name a UN member country listed in {p['region']}.",
        lambda p: E("region", p["region"]),
        lambda es: [{"region": x} for x in values(es, "region")],
        maximum=60,
    )
    geo(
        "geo.subregion",
        {"subregion": S()},
        lambda p: f"Name a UN member country listed in {p['subregion']}.",
        lambda p: E("subregion", p["subregion"]),
        lambda es: [{"subregion": x} for x in values(es, "subregion")],
    )
    geo(
        "geo.landlocked",
        {"region": S()},
        lambda p: f"Name a landlocked UN member country listed in {p['region']}.",
        lambda p: A(E("region", p["region"]), E("landlocked", True)),
        lambda es: [{"region": x} for x in values(es, "region")],
        "intermediate",
        "Requires both regional membership and landlocked status.",
    )
    geo(
        "geo.initial",
        {"letter": S()},
        lambda p: f"Name a UN member country whose common English name begins with {p['letter'].upper()}.",
        lambda p: dict(op="prefix", field="commonName", value=p["letter"]),
        lambda es: [{"letter": x} for x in values(es, "initial")],
    )
    geo(
        "geo.capital-initial",
        {"letter": S()},
        lambda p: f"Name a UN member country whose sole listed capital begins with {p['letter'].upper()}.",
        lambda p: E("capitalInitial", p["letter"]),
        lambda es: [{"letter": x} for x in values(es, "capitalInitial") if x],
        "intermediate",
        "Requires recalling a capital and mapping it back to its country.",
    )
    geo(
        "geo.name-length",
        {"letters": I(4, 16)},
        lambda p: f"Name a UN member country whose common English name has {p['letters']} letters, ignoring spaces and punctuation.",
        lambda p: E("nameLength", p["letters"]),
        lambda es: [{"letters": x} for x in range(4, 17)],
        "intermediate",
        "Requires naming and counting rather than recalling a single fact.",
    )
    geo(
        "geo.shared-border",
        {"country": S()},
        lambda p: f"Name a UN member country with a land border with {lookup[p['country']]['name']} in its primary-territory record.",
        lambda p: dict(
            op="in", field="id", value=lookup[p["country"]]["attributes"]["borders"]
        ),
        lambda es: [
            {"country": e["id"]} for e in es if e["attributes"]["borderTargetEligible"]
        ],
        "intermediate",
        "Requires recalling a neighbouring country; source coverage is limited to eligible primary-territory targets.",
    )
    geo(
        "geo.region-capital",
        {"region": S(), "letter": S()},
        lambda p: f"Name a UN member country listed in {p['region']} whose sole listed capital begins with {p['letter'].upper()}.",
        lambda p: A(E("region", p["region"]), E("capitalInitial", p["letter"])),
        lambda es: [
            {"region": r, "letter": c}
            for r, c in product(values(es, "region"), values(es, "capitalInitial"))
            if c
        ],
        "expert",
        "Combines region and capital recall.",
    )
    geo(
        "geo.regional-prefix",
        {"region": S(), "letter": S()},
        lambda p: f"Name a UN member country listed in {p['region']} whose common English name begins with {p['letter'].upper()}.",
        lambda p: A(
            E("region", p["region"]),
            dict(op="prefix", field="commonName", value=p["letter"]),
        ),
        lambda es: [
            {"region": r, "letter": c}
            for r, c in product(values(es, "region"), values(es, "initial"))
        ],
        "intermediate",
        "Combines regional membership and a name constraint.",
    )
    # Element questions avoid ambiguous physical-state and discovery-date metadata.
    chem_note = "All 118 atomic-number records are present. Names, numbers and periods come from the pinned MIT source. Numeric group questions exclude the lanthanoid/actinoid rows and unresolved group-3 convention."

    def chem(
        id,
        params,
        prompt,
        predicate,
        candidates,
        level="intermediate",
        why="Uses the periodic table classification.",
        **kw,
    ):
        add(
            id,
            "Chemistry",
            "element",
            "elements",
            params,
            prompt,
            predicate,
            candidates,
            level,
            why,
            assumptions=chem_note,
            **kw,
        )

    chem(
        "chem.period",
        {"period": I(2, 7)},
        lambda p: f"Name a chemical element in period {p['period']} of the periodic table.",
        lambda p: E("period", p["period"]),
        lambda es: [{"period": x} for x in range(2, 8)],
    )
    chem(
        "chem.group",
        {"group": I(1, 18)},
        lambda p: f"Name a chemical element in IUPAC group {p['group']}, excluding the lanthanoid and actinoid rows.",
        lambda p: E("group", p["group"]),
        lambda es: [{"group": x} for x in [1, 2, *range(4, 19)]],
        "intermediate",
        "Requires group membership; ambiguous group 3 is deliberately not generated.",
        scope=E("series", "neither"),
    )
    chem(
        "chem.series",
        {"series": Parameter("string", choices=("lanthanoid", "actinoid"))},
        lambda p: f"Name a {p['series']} element (atomic numbers {'57–71' if p['series']=='lanthanoid' else '89–103'}).",
        lambda p: E("series", p["series"]),
        lambda es: [{"series": x} for x in ["lanthanoid", "actinoid"]],
        "expert",
        "Specialist knowledge of a clearly bounded named series.",
    )
    chem(
        "chem.symbol-length",
        {"length": I(1, 2)},
        lambda p: f"Name a chemical element whose current symbol contains {p['length']} letter{'s' if p['length']!=1 else ''}.",
        lambda p: E("symbolLength", p["length"]),
        lambda es: [{"length": 1}, {"length": 2}],
        "general",
        "A familiar symbol naming task.",
    )
    chem(
        "chem.symbol-initial",
        {"letter": S()},
        lambda p: f"Name a chemical element whose current symbol begins with {p['letter'].upper()}.",
        lambda p: dict(op="prefix", field="symbol", value=p["letter"]),
        lambda es: [
            {"letter": x}
            for x in sorted({e["attributes"]["symbol"][0].lower() for e in es})
        ],
        "intermediate",
        "Requires mapping a chemical symbol to the element name.",
    )
    chem(
        "chem.name-initial",
        {"letter": S()},
        lambda p: f"Name a chemical element whose English name begins with {p['letter'].upper()}.",
        lambda p: dict(op="prefix", field="name", value=p["letter"]),
        lambda es: [{"letter": x} for x in values(es, "initial")],
        "general",
        "Allows familiar element names without requiring atomic-number recall.",
    )
    chem(
        "chem.period-parity",
        {"period": I(2, 7), "parity": Parameter("integer", choices=(0, 1))},
        lambda p: f"Name a period-{p['period']} element with an {'even' if p['parity']==0 else 'odd'} atomic number.",
        lambda p: A(
            E("period", p["period"]),
            dict(op="mod", field="number", modulus=2, value=p["parity"]),
        ),
        lambda es: [
            {"period": a, "parity": b} for a, b in product(range(2, 8), (0, 1))
        ],
        "expert",
        "Combines periodic-table placement with atomic-number reasoning.",
    )
    chem(
        "chem.period-symbol",
        {"period": I(2, 7), "length": I(1, 2)},
        lambda p: f"Name a period-{p['period']} element whose symbol contains {p['length']} letter{'s' if p['length']!=1 else ''}.",
        lambda p: A(E("period", p["period"]), E("symbolLength", p["length"])),
        lambda es: [
            {"period": a, "length": b} for a, b in product(range(2, 8), (1, 2))
        ],
        "expert",
        "Combines period membership and symbolic notation.",
    )

    # Bounded mathematical predicates are exact, with no popularity fabrication.
    def maths(
        id,
        params,
        prompt,
        predicate,
        candidates,
        level="intermediate",
        why="Requires exact integer reasoning.",
        **kw,
    ):
        add(
            id,
            "Mathematics",
            "integer",
            "integers",
            params,
            prompt,
            predicate,
            candidates,
            level,
            why,
            assumptions="Positive integers only; both interval endpoints are included. Exact predicates are computed over the complete declared 1–1000 universe.",
            **kw,
        )

    intervals = [(1, 20), (21, 50), (51, 100), (101, 200)]
    maths(
        "math.primes",
        {"lower": I(1, 1000), "upper": I(1, 1000)},
        lambda p: f"Name a prime number from {p['lower']} to {p['upper']}, inclusive.",
        lambda p: A(E("prime", True), R("value", p["lower"], p["upper"])),
        lambda es: [{"lower": a, "upper": b} for a, b in intervals],
        "general",
        "Primality in non-overlapping intervals; not nested cosmetic upper bounds.",
    )
    maths(
        "math.divisors",
        {"number": I(12, 120)},
        lambda p: f"Name a positive divisor of {p['number']} other than 1 or {p['number']}.",
        lambda p: A(
            dict(op="mod", field="value", modulus=1, value=0),
            dict(
                op="in",
                field="value",
                value=[d for d in range(2, p["number"]) if p["number"] % d == 0],
            ),
        ),
        lambda es: [{"number": n} for n in range(12, 121)],
        "general",
        "Tests factorisation, with trivial answers 1 and the number excluded.",
    )
    maths(
        "math.prime-factors",
        {"number": I(30, 840)},
        lambda p: f"Name a distinct prime factor of {p['number']}.",
        lambda p: A(
            E("prime", True),
            dict(
                op="in",
                field="value",
                value=[d for d in range(2, p["number"] + 1) if p["number"] % d == 0],
            ),
        ),
        lambda es: [{"number": n} for n in range(30, 841, 6)],
        "expert",
        "Requires recognising prime factors of a composite integer.",
    )
    maths(
        "math.common-divisors",
        {"a": I(12, 120), "b": I(12, 120)},
        lambda p: f"Name a common positive divisor of {p['a']} and {p['b']}, other than 1.",
        lambda p: dict(
            op="in",
            field="value",
            value=[
                d
                for d in range(2, min(p["a"], p["b"]) + 1)
                if p["a"] % d == 0 and p["b"] % d == 0
            ],
        ),
        lambda es: [
            {"a": a, "b": b}
            for a, b in combinations(
                [12, 18, 24, 30, 36, 40, 48, 54, 60, 72, 84, 90, 96, 108, 120], 2
            )
        ],
        "intermediate",
        "Combines divisibility constraints for two different numbers.",
    )
    maths(
        "math.perfect-powers",
        {"exponent": I(3, 5)},
        lambda p: f"Name a positive integer no greater than 1000 that is a perfect { {3:'cube',4:'fourth power',5:'fifth power'}[p['exponent']]}.",
        lambda p: dict(
            op="in",
            field="value",
            value=[
                n ** p["exponent"] for n in range(1, 11) if n ** p["exponent"] <= 1000
            ],
        ),
        lambda es: [{"exponent": n} for n in [3, 4, 5]],
        "intermediate",
        "Requires integer powers rather than word variation.",
    )
    for id, field, label, formula in [
        ("triangular", "triangular", "triangular", "n(n+1)/2"),
        ("pentagonal", "pentagonal", "pentagonal", "n(3n−1)/2"),
        ("hexagonal", "hexagonal", "hexagonal", "n(2n−1)"),
    ]:
        # These are distinct mathematical constructions with explicitly given definitions.
        maths(
            "math." + id,
            {"lower": I(1, 1000), "upper": I(1, 1000)},
            lambda p, label=label, formula=formula: f"Name a {label} number from {p['lower']} to {p['upper']}, inclusive (form {formula}, positive integer n).",
            lambda p, field=field: A(
                E(field, True), R("value", p["lower"], p["upper"])
            ),
            lambda es: [{"lower": 1, "upper": 100}, {"lower": 101, "upper": 500}],
            "expert",
            "Uses a specified polygonal-number formula.",
        )
    maths(
        "math.fibonacci",
        {"lower": I(1, 1000), "upper": I(1, 1000)},
        lambda p: f"Name a Fibonacci number from {p['lower']} to {p['upper']}, inclusive (sequence starts 1, 1, 2).",
        lambda p: A(E("fibonacci", True), R("value", p["lower"], p["upper"])),
        lambda es: [{"lower": 1, "upper": 50}, {"lower": 51, "upper": 1000}],
        "intermediate",
        "Requires recall or construction of a sequence.",
    )
    maths(
        "math.pythagorean-leg",
        {"hypotenuse": I(5, 100)},
        lambda p: f"Name an integer leg length of a right triangle with integer sides and hypotenuse {p['hypotenuse']}.",
        lambda p: dict(
            op="in",
            field="value",
            value=[
                a
                for a in range(1, p["hypotenuse"])
                if any(
                    a * a + b * b == p["hypotenuse"] ** 2
                    for b in range(1, p["hypotenuse"])
                )
            ],
        ),
        lambda es: [{"hypotenuse": x} for x in [25, 50, 65, 75, 85, 100]],
        "expert",
        "Requires Pythagorean triples and excludes zero-length sides.",
    )
    return result
