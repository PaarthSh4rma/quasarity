import { chromium, devices } from "playwright";
import { expect } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";

const version = process.argv[2];
if (!["before", "after"].includes(version))
  throw new Error("Use before or after");
const host = process.env.QUASARITY_PREVIEW ?? "http://127.0.0.1:4177";
const out = `docs/screenshots/v030/${version}`;
mkdirSync(out, { recursive: true });
const bundle = JSON.parse(readFileSync("data/generated/content-4.json"));
const entities = new Map(bundle.entities.map((e) => [e.id, e]));
function scores(q) {
  const bands = [
    ...new Set(Object.values(q.priors).filter((v) => v !== null)),
  ].sort((a, b) => a - b);
  return new Map(
    q.answerIds.map((id) => [
      id,
      Math.round(20 + (80 * bands.indexOf(q.priors[id])) / (bands.length - 1)),
    ]),
  );
}
const flagship = bundle.questions.filter((q) => q.rarity.eligible);
const legendary = flagship.find((q) =>
  [...scores(q).values()].some((n) => n >= 84 && n < 96),
);
const first = [
  flagship.find((q) =>
    q.id.startsWith("astronomy.satellites-by-cutoff:saturn"),
  ),
  legendary,
  flagship.find((q) => q.id.startsWith("geography.baltic-shores:")),
  flagship.find((q) => q.id.startsWith("cinema.oscar-costume:")),
];
const questions = [
  ...first,
  ...flagship.filter((q) => !first.includes(q)).slice(0, 3),
];
const now = Date.now();
const browser = await chromium.launch();
try {
  for (const [screen, context] of [
    ["desktop", { viewport: { width: 1440, height: 1000 } }],
    ["mobile", { ...devices["Pixel 7"], deviceScaleFactor: 1 }],
  ]) {
    const record = version === "after" && screen === "desktop";
    const session = await browser.newContext({
      ...context,
      ...(record && {
        recordVideo: {
          dir: "test-results/voyager-video",
          size: { width: 960, height: 660 },
        },
      }),
    });
    const page = await session.newPage();
    page.setDefaultTimeout(18000);
    const capture = async (name) => {
      await page.screenshot({
        path: `${out}/${screen}-${name}.png`,
        fullPage: true,
        animations: "disabled",
      });
      process.stdout.write(`${version} ${screen} ${name}\n`);
    };
    const nav = (name) => page.getByRole("button", { name, exact: true });
    await page.goto(host);
    await expect(
      page.getByRole("button", { name: /^Launch expedition/ }),
    ).toBeEnabled();
    await capture("launch");
    await page.getByRole("button", { name: /^Open Observatory/ }).click();
    await expect(
      page.getByRole("button", { name: "Begin expedition" }),
    ).toBeVisible();
    await capture("observatory");
    await page.evaluate(
      async (payload) => {
        await new Promise((resolve, reject) => {
          const request = indexedDB.open("outlier-flight", 1);
          request.onerror = reject;
          request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction("player", "readwrite");
            tx.objectStore("player").put(payload, "current");
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onerror = reject;
          };
        });
      },
      {
        schemaVersion: 2,
        revision: 0,
        settings: { untimed: true, reducedMotion: false },
        history: [],
        exposed: [],
        discoveries: {},
        bestScore: 0,
        mission: {
          id: "voyager-audit",
          seed: "voyager-audit",
          contentVersion: bundle.version,
          contentChecksum: bundle.checksum,
          compositionVersion: bundle.compositionVersion,
          rulesetVersion: bundle.rulesetVersion,
          scoringVersion: bundle.scoringVersion,
          phase: "briefing",
          mode: "explore",
          duration: null,
          questionIds: questions.map((q) => q.id),
          index: 0,
          deadline: null,
          results: [],
          startedAt: now,
        },
      },
    );
    await page.reload();
    await page.getByRole("button", { name: /^Resume expedition/ }).click();
    await capture("briefing");
    await page.getByRole("button", { name: /^Begin expedition/ }).click();
    await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toBeFocused();
    await capture("gameplay");
    for (const [i, q] of questions.entries()) {
      const aim = [20, 87, 100, 0][i] ?? 100;
      const candidate = [...scores(q)].find(([, score]) =>
        aim === 87 ? score >= 84 && score < 96 : score === aim,
      )?.[0];
      await page
        .getByLabel("YOUR ANSWER", { exact: true })
        .fill(
          candidate ? entities.get(candidate).name : "not in this factual set",
        );
      await nav("Submit answer").click();
      if (candidate)
        await expect(
          page.getByText("ANSWER CONFIRMED", { exact: true }),
        ).toBeVisible();
      else await expect(page.locator(".reveal-main")).toBeVisible();
      if (i < 4)
        await capture(["common", "legendary", "quasar", "incorrect"][i]);
      if (i === 6) await capture("final-reveal");
      await page
        .getByRole("button", {
          name: i === 6 ? /View expedition report/ : /Next question/,
        })
        .click();
    }
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await capture("report");
    if (version === "after") {
      await page.locator(".report-rewards").screenshot({
        path: `${out}/${screen}-achievement.png`,
        animations: "disabled",
      });
    }
    await nav("Star Atlas").click();
    await capture("atlas");
    await nav("Discovery Codex").click();
    await capture("codex");
    if (version === "after") {
      await page.locator(".codex-entry button").first().click();
      await capture("entity");
      await nav("Hangar").click();
      await capture("hangar");
      await nav("Knowledge profile").click();
      await capture("profile");
      await page.getByRole("button", { name: "Mission patches" }).click();
      await capture("patches");
    }
    await nav("Flight Log").click();
    await capture("history");
    await nav("Settings").click();
    await capture("settings");
    await page.getByRole("link", { name: "DATA & SOURCES" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Data and attribution",
    );
    await capture("attribution");
    const video = page.video();
    await session.close();
    if (video) await video.saveAs(`${out}/${screen}-flight.webm`);
  }
} finally {
  await browser.close();
}
