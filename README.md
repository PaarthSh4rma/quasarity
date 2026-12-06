# OUTLIER

**The universe rewards those who think differently.**

A free reverse-trivia space expedition. Give a correct answer other people might overlook; estimated rarity powers your ship. Seven questions. Unlimited departures. No account, ads or paid API.

This repository implements the Milestone 0/1 foundation, **not the complete V1 release**. A small source-referenced bank supports the first playable loop. All rarity is an editorial estimate and every local score is unverified.

## Run locally

Node 24 LTS, npm 11+, Python 3.11+.

```sh
npm ci
npm run dev
# http://localhost:3000
```

## Verify

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
.venv/bin/python -m pytest tools
```

Domain tests, Python content validation and a production build are included in `npm run check`; browser tests start their own production server after a build. See docs/testing.md for details.

## Documentation

- [Product mandate](docs/product/specification.md)
- [Architecture](docs/architecture/overview.md) and [decisions](docs/decisions)
- [Design system](docs/design/system.md)
- [Source attribution](data/sources/README.md)
- [Rarity model](docs/decisions/0002-content-and-scoring.md)
- [Roadmap](docs/product/roadmap.md), [limitations](docs/limitations.md) and [delivery evidence](docs/delivery.md)
- [Deployment](docs/deployment.md) and [security](docs/security.md)

Original source is copyright its contributors. No open-source license has been selected; public visibility does not itself grant a software license. Third-party facts and references retain their own terms; no third-party artwork or prose is bundled.
