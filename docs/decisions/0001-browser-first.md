# ADR 0001: Browser-first static modular monolith

Status: accepted, 2026-12-06.

Use Next.js/React/TypeScript with statically exported pages and independently tested domain modules. A backend adds no value to the initial local game. Static hosting is portable, avoids recurring infrastructure costs and keeps personal data local. Public client content cannot provide anti-cheat security.

Use CSS custom properties and authored CSS for the small visual system. Tailwind and Motion are deferred: native CSS covers this slice without extra runtime or toolchain weight. Use system fonts so builds and gameplay have no external font requests.

Use Zod for runtime contracts, native IndexedDB for persistence, Vitest for domain tests, Playwright plus axe for rendered behavior, and Python/pytest for content checks. Pin dependencies with a lockfile after verifying registry peer requirements. Node 24 LTS is the CI target; Node 20.9 is Next.js's minimum.
