# QUASARITY

**Extraordinary answers. Extraordinary distances.**

The knowledge exploration game.

A free reverse-trivia expedition: seven questions, many correct answers, estimated rarity as propulsion. Unlimited local play. No accounts, ads, tracking, paid APIs or cloud backend.

V0.2.1 SUPERNOVA includes **403 questions across 12 categories**. Flagship expeditions use 28 questions with contextual editorial estimates. The untimed Observatory offers 375 practice questions. The original missions still resolve against their archived questions and scores. Independent factual acceptance and human playtesting are pending.

## Play locally

Node 24 LTS, npm and Python 3.11+:

```sh
npm ci
npm run dev
# http://localhost:3000
```

Use `npm run dev -- --port 3100` if port 3000 is occupied. Production: `npm run build && npm run preview`, then http://127.0.0.1:4177.

## Rebuild, inspect and verify

```sh
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
npm run data:build
npm run knowledge -- summary
npm run knowledge -- reproduce chem.group --parameters '{"group":18}'
npm run check
.venv/bin/python -m pytest tools
npm run build
npx playwright install chromium
npm run test:e2e
```

Normal content compilation is network-free. Acquisition of an exact approved snapshot is a separate explicit command. See the [knowledge operating guide](docs/knowledge-engine.md) for entity/question/provenance inspection, rejection reports, seeded simulation and source extension instructions.

## Review the delivery

- [SUPERNOVA delivery and measurements](docs/delivery-v021.md)
- [SUPERNOVA review sample](docs/review/supernova-sample.md), [rarity evaluation](docs/review/supernova-rarity.md) and [playtest protocol](docs/review/supernova-playtest.md)
- [Historical V0.2 delivery](docs/delivery-v02.md)
- [Deterministic human content sample](docs/review/ignition-sample.md) — acceptance pending
- [Rarity evaluation](docs/review/rarity-evaluation.md), [sources/licenses](docs/review/source-evaluation.md) and [known limitations](docs/limitations.md)
- [Architecture](docs/architecture/overview.md), [decisions](docs/decisions), [product directive](docs/product/directive-003.md), [roadmap](docs/product/roadmap.md)
- [Original delivery](docs/delivery.md), [testing](docs/testing.md), [deployment](docs/deployment.md), [security](docs/security.md)

Compiled country-derived database rights are ODbL 1.0; element data retains the MIT notice. The local static export offers data/license downloads. Software source licensing remains unchanged; no software open-source license has been selected. See data/generated/DATABASE-LICENSE.md and data/licenses/.
