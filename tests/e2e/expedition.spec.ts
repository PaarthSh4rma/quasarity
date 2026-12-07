import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import rawBundle from "../../data/generated/content-2.json" with { type: "json" };
import supernovaBundle from "../../data/generated/content-3.json" with { type: "json" };
import currentBundle from "../../data/generated/content-4.json" with { type: "json" };
import legacyBundle from "../../data/bundles/content-1.json" with { type: "json" };
import { writeFileSync } from "node:fs";
const bundle = {
  questions: [currentBundle, supernovaBundle, rawBundle].flatMap((source) =>
    source.questions.map((q) => ({
      ...q,
      answers: q.answerIds.map((id) =>
        source.entities.find((e) => e.id === id)!,
      ),
    })),
  ),
};

async function home(page: Page) {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: /^Launch expedition/ }),
  ).toBeEnabled();
}
async function start(page: Page, untimed = true) {
  await home(page);
  if (untimed)
    await page.getByRole("checkbox", { name: "Untimed exploration" }).check();
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await page.getByRole("button", { name: "Begin expedition" }).click();
  await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toBeFocused();
}
async function correct(page: Page) {
  await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toBeVisible();
  const text = await page.getByRole("heading", { level: 1 }).textContent();
  const q = bundle.questions.find((q) => q.prompt === text);
  expect(q).toBeTruthy();
  await page
    .getByLabel("YOUR ANSWER", { exact: true })
    .fill(q!.answers.at(-1)!.name);
  await page.getByRole("button", { name: "Submit answer" }).click();
  await expect(
    page.getByText("ANSWER CONFIRMED", { exact: true }),
  ).toBeVisible();
  return {
    id: q!.answers.at(-1)!.id,
    score: Number(
      (await page.locator(".reveal-main strong").textContent())!.replace(
        "+",
        "",
      ),
    ),
  };
}
async function audit(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test("launch control is responsive, accessible and keyboard navigable", async ({
  page,
}, info) => {
  const began = Date.now();
  await home(page);
  const timings = await page.evaluate(() => ({
    registryInitializationMs: performance
      .getEntriesByName("outlier-content-registry")
      .at(-1)?.duration,
    navigation: performance
      .getEntriesByType("navigation")
      .map((e) => ({ duration: e.duration })),
    userAgent: navigator.userAgent,
  }));
  writeFileSync(
    info.outputPath("browser-timings.json"),
    JSON.stringify(
      {
        ...timings,
        readyFromNavigationMs: Date.now() - began,
        conditions:
          "Production static export, localhost, no throttling, four parallel Playwright workers.",
      },
      null,
      2,
    ) + "\n",
  );
  await audit(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await page.screenshot({
    path: info.outputPath(`launch.png`),
    fullPage: true,
  });
});

test("a complete seven-round expedition, report, discoveries and unlimited replay", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await start(page);
  await audit(page);
  await page.screenshot({
    path: info.outputPath(`gameplay.png`),
    fullPage: true,
  });
  let score = 0;
  const discoveries = new Set<string>();
  for (let i = 0; i < 7; i++) {
    if (i === 0) await page.context().setOffline(true);
    const result = await correct(page);
    score += result.score;
    discoveries.add(result.id);
    if (i === 0) await page.context().setOffline(false);
    if (i === 0)
      await page.screenshot({
        path: info.outputPath(`reveal.png`),
        fullPage: true,
      });
    await page
      .getByRole("button", {
        name: i === 6 ? "View expedition report" : "Next question",
        exact: false,
      })
      .click();
  }
  await expect(
    page.getByText("EXPEDITION COMPLETE / FLIGHT REPORT"),
  ).toBeVisible();
  await expect(page.locator(".report-score strong")).toHaveText(String(score));
  await expect(page.locator(".report-round")).toHaveCount(7);
  await audit(page);
  await page.screenshot({
    path: info.outputPath(`report.png`),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Share flight report" }).click();
  await expect(
    page.getByRole("textbox", { name: "Spoiler-free flight report" }),
  ).toContainText(`${score}/700`);
  await page
    .getByRole("button", { name: "Discovery Codex", exact: true })
    .click();
  await expect(page.locator(".codex-entry")).toHaveCount(discoveries.size);
  await page.getByRole("searchbox").fill("zzzz-no-match");
  await expect(
    page.getByText("No discoveries match these coordinates."),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("");
  await audit(page);
  await page.getByRole("button", { name: "Flight Log", exact: true }).click();
  await expect(page.locator(".history-row")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Launch Control", exact: true })
    .click();
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await expect(
    page.getByRole("button", { name: "Begin expedition" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("incorrect answer, refresh/reveal recovery, passing and active session resume", async ({
  page,
}) => {
  await start(page);
  await page
    .getByLabel("YOUR ANSWER", { exact: true })
    .fill("this is not a factual answer");
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("OUTSIDE THE ANSWER SET", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Resume expedition" }).click();
  await expect(
    page.getByText("OUTSIDE THE ANSWER SET", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("button", { name: "Pass this question" }).click();
  await expect(
    page.getByText("QUESTION PASSED", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toBeVisible();
  const question = await page.getByRole("heading", { level: 1 }).textContent();
  await page.reload();
  await page.getByRole("button", { name: "Resume expedition" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(question!);
  await expect(page.locator(".telemetry-score strong")).toHaveText(
    /^0\s*\/\s*700$/,
  );
});

test("deadline wins after background time and refresh", async ({ page }) => {
  await page.clock.install();
  await start(page, false);
  await page.clock.fastForward(26000);
  await expect(page.getByText("WINDOW CLOSED", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Resume expedition" }).click();
  await expect(page.getByText("WINDOW CLOSED", { exact: true })).toBeVisible();
  await expect(page.locator(".reveal-main strong")).toHaveText("+0");
});

test("corrupt storage has intentional recovery and preserves normal gameplay", async ({
  page,
}) => {
  await home(page);
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open("outlier-flight", 1);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("player", "readwrite");
      tx.objectStore("player").put({ schemaVersion: 99 }, "current");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Device storage needs attention.",
  );
  await page.getByRole("button", { name: "Continue without saving" }).click();
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await page.getByRole("button", { name: "Begin expedition" }).click();
  await correct(page);
  await expect(
    page.getByText("Memory-only flight.", { exact: false }),
  ).toBeVisible();
});

test("settings exports valid player data and resets only after confirmation", async ({
  page,
}) => {
  await start(page);
  await correct(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await audit(page);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export flight data" }).click();
  expect((await download).suggestedFilename()).toBe(
    "quasarity-flight-data.json",
  );
  await page
    .getByRole("button", { name: "Reset device data", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Confirm reset" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keep my data" }).click();
  await expect(
    page.getByRole("button", { name: "Confirm reset" }),
  ).not.toBeVisible();
  await page
    .getByRole("button", { name: "Reset device data", exact: true })
    .click();
  await page.getByRole("button", { name: "Confirm reset" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Device data reset." }),
  ).toHaveText("Device data reset.");
  await page
    .getByRole("button", { name: "Discovery Codex", exact: true })
    .click();
  await expect(page.locator(".codex-entry")).toHaveCount(0);
});

test("concurrent tabs cannot silently overwrite saved flight progress", async ({
  page,
  context,
}) => {
  await home(page);
  const second = await context.newPage();
  await home(second);
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await expect(second.getByRole("main").getByRole("alert")).toContainText(
    "Flight data changed in another tab.",
  );
  await expect(
    second.getByRole("button", { name: /^Launch expedition/ }),
  ).toBeDisabled();
  await second.getByRole("button", { name: "Reload flight data" }).click();
  await expect(
    second.getByRole("button", { name: "Resume expedition" }),
  ).toBeVisible();
  await second.close();
});

async function storeSnapshot(page: Page, snapshot: unknown) {
  await page.evaluate(async (value) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open("outlier-flight", 1);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("player", "readwrite");
      tx.objectStore("player").put(value, "current");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }, snapshot);
}

function legacyState() {
  const questionIds = legacyBundle.questions.slice(0, 7).map((q) => q.id);
  const history = {
    id: "archived-flight",
    seed: "archived-flight",
    contentVersion: "content-1",
    scoringVersion: "editorial-1",
    phase: "complete",
    mode: "practice",
    duration: null,
    questionIds,
    index: 6,
    deadline: null,
    startedAt: 0,
    results: legacyBundle.questions.slice(0, 7).map((q) => ({
      questionId: q.id,
      verdict: "valid",
      answer: q.answers.at(-1)!.name,
      entityId: q.answers.at(-1)!.id,
      score: 100,
      method: "canonical",
      reason: "Matched a verified answer.",
      at: 1,
    })),
  };
  return {
    schemaVersion: 1,
    revision: 0,
    settings: { untimed: true, reducedMotion: false },
    mission: {
      ...history,
      id: "legacy-interrupted",
      seed: "legacy-interrupted",
      phase: "active",
      index: 0,
      results: [],
    },
    history: [history],
    discoveries: {
      "rocky-worlds:0": {
        questionId: "rocky-worlds",
        at: 1,
        missionId: "archived-flight",
      },
    },
    exposed: questionIds,
    bestScore: 700,
  };
}

test("content-1 progress migrates, resumes and reports its historical scoring", async ({
  page,
}) => {
  await home(page);
  await storeSnapshot(page, legacyState());
  await page.reload();
  await page.getByRole("button", { name: "Resume expedition" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Name a terrestrial planet in our Solar System.",
  );
  await page.getByLabel("YOUR ANSWER", { exact: true }).fill("Mercurry");
  await page.getByRole("button", { name: "Submit answer" }).click();
  await expect(
    page.getByText("ANSWER CONFIRMED", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".reveal-main strong")).toHaveText("+100");
  await page.reload();
  await page.getByRole("button", { name: "Resume expedition" }).click();
  await expect(page.locator(".reveal-main h2")).toHaveText("Mercury");
  const requests: string[] = [];
  page.on("request", (request) =>
    requests.push(new URL(request.url()).pathname),
  );
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Resume expedition" }),
  ).toBeEnabled();
  expect(requests.some((path) => /content-[123]\..+\.qz$/.test(path))).toBe(
    false,
  );
  await page.getByRole("button", { name: "Flight Log", exact: true }).click();
  await page.locator(".history-row").click();
  await expect(page.locator(".report-score strong")).toHaveText("700");
  expect(requests.some((path) => /content-1\..+\.qz$/.test(path))).toBe(true);
  await expect(page.locator(".report-round")).toHaveCount(7);
  await page
    .getByRole("button", { name: "Discovery Codex", exact: true })
    .click();
  await expect(page.locator(".codex-entry")).toHaveCount(2);
  await page.getByRole("button", { name: /^Earth Astronomy/ }).click();
  await expect(
    page.getByRole("heading", { name: "Earth", exact: true }),
  ).toBeVisible();
});

test("an ambiguous answer can be clarified without extending its response window", async ({
  page,
}) => {
  await home(page);
  const africa = rawBundle.questions.find(
    (q) => q.templateId === "geo.region" && q.parameters.region === "Africa",
  )!;
  const ids = [
    africa.id,
    ...rawBundle.questions
      .filter((q) => q.id !== africa.id)
      .slice(0, 6)
      .map((q) => q.id),
  ];
  const deadline = Date.now() + 25000;
  const mission = {
    id: "ambiguity-flight",
    seed: "ambiguity-flight",
    contentVersion: "content-2",
    contentChecksum: rawBundle.checksum,
    compositionVersion: "composition-2",
    rulesetVersion: "knowledge-2",
    selectionRelaxations: [],
    scoringVersion: "editorial-1",
    phase: "active",
    mode: "explore",
    duration: 25,
    questionIds: ids,
    index: 0,
    deadline,
    results: [],
    startedAt: Date.now(),
  };
  await storeSnapshot(page, {
    schemaVersion: 2,
    revision: 0,
    settings: { untimed: false, reducedMotion: false },
    mission,
    history: [],
    discoveries: {},
    exposed: [],
    bestScore: 0,
  });
  await page.reload();
  await page.getByRole("button", { name: "Resume expedition" }).click();
  await page.getByLabel("YOUR ANSWER", { exact: true }).fill("Congo");
  await page.getByRole("button", { name: "Submit answer" }).click();
  await expect(page.locator("#answer-notice")).toContainText(
    "Please be more specific",
  );
  await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toBeEnabled();
  await page.getByLabel("YOUR ANSWER", { exact: true }).fill("Congo-Kinshasa");
  await page.getByRole("button", { name: "Submit answer" }).click();
  await expect(
    page.getByText("ANSWER CONFIRMED", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".reveal-main h2")).toHaveText(
    "Democratic Republic of the Congo",
  );
});

test("data attribution offers the licensed derivative database and source notices", async ({
  page,
}) => {
  await home(page);
  await page.getByRole("link", { name: "DATA & SOURCES" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Data and attribution",
  );
  await expect(
    page.getByText("Open Database License (ODbL 1.0)", { exact: true }),
  ).toBeVisible();
  const active = await page.request.get("/data/content-4.json");
  expect(active.ok()).toBe(true);
  expect((await active.json()).checksum).toBe(currentBundle.checksum);
  const archived = await page.request.get("/data/content-3.json");
  expect(archived.ok()).toBe(true);
  expect((await archived.json()).checksum).toBe(supernovaBundle.checksum);
  const response = await page.request.get("/data/content-2.json");
  expect(response.ok()).toBe(true);
  expect((await response.json()).checksum).toBe(rawBundle.checksum);
  expect((await page.request.get("/data/elements-LICENSE.txt")).ok()).toBe(
    true,
  );
});

test("generated chemistry and mathematics render real explanations", async ({
  page,
}, info) => {
  await home(page);
  for (const [category, template] of [
    ["chemistry", "chem.period"],
    ["mathematics", "math.divisors"],
  ]) {
    const q = rawBundle.questions.find((q) => q.templateId === template)!;
    const questionIds = [
      q.id,
      ...rawBundle.questions
        .filter((other) => other.id !== q.id)
        .slice(0, 6)
        .map((other) => other.id),
    ];
    const mission = {
      id: "inspection-" + category,
      seed: "inspection-" + category,
      contentVersion: "content-2",
      contentChecksum: rawBundle.checksum,
      compositionVersion: "composition-2",
      rulesetVersion: "knowledge-2",
      selectionRelaxations: [],
      scoringVersion: "editorial-1",
      phase: "active",
      mode: "practice",
      duration: null,
      questionIds,
      index: 0,
      deadline: null,
      results: [],
      startedAt: Date.now(),
    };
    await storeSnapshot(page, {
      schemaVersion: 2,
      revision: 0,
      settings: { untimed: true, reducedMotion: false },
      mission,
      history: [],
      discoveries: {},
      exposed: [],
      bestScore: 0,
    });
    await page.reload();
    await page.getByRole("button", { name: "Resume expedition" }).click();
    await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toBeVisible();
    await page.screenshot({
      path: info.outputPath(`${category}.png`),
      fullPage: true,
    });
    await correct(page);
    if (category === "mathematics")
      await expect(page.locator(".reveal")).toContainText("with no remainder");
    await page.screenshot({
      path: info.outputPath(`${category}-reveal.png`),
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("QUASARITY launches a separate Observatory and keeps the flagship rarity pool", async ({
  page,
}) => {
  await home(page);
  await expect(page).toHaveTitle(/QUASARITY/);
  await expect(
    page.getByRole("link", { name: "QUASARITY Launch Control" }),
  ).toBeVisible();
  expect((await page.request.get("/icon.svg")).ok()).toBe(true);
  await page.getByRole("button", { name: /Open Observatory/ }).click();
  await page.getByRole("button", { name: "Begin expedition" }).click();
  await expect(page.getByText(/OBSERVATORY PRACTICE/)).toBeVisible();
  await expect(page.locator('[role="timer"]')).toHaveAttribute(
    "aria-label",
    "Untimed round",
  );
  const prompt = await page.locator("h1").textContent();
  expect(
    currentBundle.questions.find((question) => question.prompt === prompt)
      ?.rarity.eligible,
  ).toBe(false);
  const result = await correct(page);
  expect(result.score).toBe(60);
  await expect(
    page.getByText("PRACTICE POINTS", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Every correct Observatory answer earns 60 practice points.",
    ),
  ).toBeVisible();
});

test("playtest feedback is opt-in, persists locally and exports separately", async ({
  page,
}, testInfo) => {
  await home(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Export playtest observations" }),
  ).toHaveCount(0);

  await page.goto("/?playtest=1");
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await page.getByRole("button", { name: "Begin expedition" }).click();
  await page.getByRole("button", { name: /Pass/i }).click();
  await page.getByText("Playtest feedback", { exact: true }).click();
  await page
    .getByRole("combobox", { name: "Observation", exact: true })
    .selectOption("ratings");
  await page.getByRole("spinbutton", { name: /^Enjoyment/ }).fill("4");
  await page.getByRole("spinbutton", { name: /^Difficulty/ }).fill("3");
  await page.getByRole("button", { name: "Save observation" }).click();
  await expect(
    page.getByText("Observation saved on this device."),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath(`playtest.png`),
    fullPage: true,
    animations: "disabled",
  });

  await page.reload();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export playtest observations" })
    .click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("quasarity-playtest.json");
  const { readFile } = await import("node:fs/promises");
  const data = JSON.parse(await readFile(await download.path(), "utf8"));
  expect(data.schemaVersion).toBe(1);
  expect(data.observations).toEqual([
    expect.objectContaining({
      contentVersion: "content-4",
      kind: "ratings",
      enjoyment: 4,
      difficulty: 3,
    }),
  ]);
});

test("local calibration records a first answer before revealing any ranks", async ({
  page,
}) => {
  await page.goto("/?playtest=calibration");
  await page.getByRole("checkbox", { name: "Untimed exploration" }).check();
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await page.getByRole("button", { name: "Begin expedition" }).click();
  await expect(page.getByText(/Explore all .* valid answers/)).toHaveCount(0);
  const capture = page.getByLabel("First answer you thought of");
  await capture.fill("My first thought");
  await page.getByRole("button", { name: "Save observation" }).click();
  await expect(
    page.getByText("Observation saved on this device."),
  ).toBeVisible();
  await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toHaveValue("");
});
