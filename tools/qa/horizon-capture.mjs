import { chromium, devices, expect } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { releaseFixture } from "./horizon-release-fixture.mjs";

const path = "docs/screenshots/v040";
mkdirSync(path, { recursive: true });
const bank = JSON.parse(readFileSync("data/generated/content-4.json", "utf8"));
const legacy = JSON.parse(readFileSync("data/bundles/content-1.json", "utf8"));
const questions = new Map(bank.questions.map((q) => [q.prompt, q]));
const entities = new Map(bank.entities.map((e) => [e.id, e.name]));
const browser = await chromium.launch();
const fixture = await releaseFixture();
const { origin } = fixture;

function button(page, name) {
  return page.getByRole("button", { name, exact: typeof name === "string" });
}
async function capture(page, device, screen) {
  await page.screenshot({
    path: `${path}/${device}-${screen}.png`,
    fullPage: true,
    animations: "disabled",
  });
  console.log(device, screen);
}
async function motionless(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
}
async function initial(page) {
  await page.clock.setFixedTime(new Date("2026-12-09T13:00:00Z"));
  await motionless(page);
  await page.goto(origin);
  await expect(button(page, /^Launch expedition/)).toBeEnabled();
}
async function play(page, useAnswers) {
  await button(page, /^Begin expedition/).click();
  for (let index = 0; index < 7; index++) {
    const input = page.getByLabel("YOUR ANSWER", { exact: true });
    await expect(input).toBeVisible();
    if (useAnswers) {
      const prompt = (
        await page.locator(".question-console h1").innerText()
      ).trim();
      const q = questions.get(prompt);
      const id = [...q.answerIds].sort(
        (left, right) => q.priors[right] - q.priors[left],
      )[0];
      await input.fill(entities.get(id));
      await button(page, "Submit answer").click();
    } else await button(page, "Pass this question").click();
    await button(
      page,
      index === 6 ? /^View expedition report/ : /^Next question/,
    ).click();
  }
  await expect(
    page.getByRole("heading", { name: "Flight complete." }),
  ).toBeVisible();
}
async function prepare(page) {
  await button(page, "Settings").click();
  await button(page, "Prepare offline play").click();
  await expect(page.getByText(/^Offline ready ·/)).toBeVisible({
    timeout: 20_000,
  });
}
async function seedHistory(page) {
  const chosen = legacy.questions.slice(0, 7);
  const questionIds = chosen.map((q) => q.id);
  const id = "historical-evidence";
  const flight = {
    id,
    seed: id,
    contentVersion: "content-1",
    scoringVersion: "editorial-1",
    phase: "complete",
    mode: "practice",
    duration: null,
    questionIds,
    index: 6,
    deadline: null,
    startedAt: Date.UTC(2026, 11, 6),
    results: chosen.map((q, index) => ({
      questionId: q.id,
      verdict: "valid",
      answer: q.answers.at(-1).name,
      entityId: q.answers.at(-1).id,
      score: 100,
      method: "canonical",
      reason: "Matched a verified answer.",
      at: Date.UTC(2026, 11, 6) + index + 1000,
    })),
  };
  const player = {
    schemaVersion: 1,
    revision: 0,
    settings: { untimed: true, reducedMotion: true },
    mission: null,
    history: [flight],
    exposed: questionIds,
    bestScore: 700,
    discoveries: {},
  };
  await page.evaluate(
    (value) =>
      new Promise((done, reject) => {
        const open = indexedDB.open("outlier-flight", 1);
        open.onerror = reject;
        open.onsuccess = () => {
          const database = open.result;
          const transaction = database.transaction("player", "readwrite");
          transaction.objectStore("player").put(value, "current");
          transaction.oncomplete = () => {
            database.close();
            done();
          };
          transaction.onerror = reject;
        };
      }),
    player,
  );
}

try {
  for (const device of ["desktop", "mobile"]) {
    fixture.edition = 0;
    const context = await browser.newContext(
      device === "mobile"
        ? devices["Pixel 7"]
        : { viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 },
    );
    const page = await context.newPage();
    await context.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async () => {
            throw new Error("Clipboard permission denied");
          },
        },
      }),
    );
    await initial(page);
    await capture(page, device, "launch-control");
    await button(page, "Daily Expedition").click();
    await expect(
      page.getByRole("heading", { name: "Daily Expedition." }),
    ).toBeVisible();
    await capture(page, device, "daily-briefing");
    await play(page, true);
    await capture(page, device, "daily-report");
    await button(page, "Copy Wormhole link").click();
    await expect(page.getByText(/Select and copy/)).toBeVisible();
    const link = await page
      .getByLabel("Spoiler-free flight report")
      .inputValue();
    await button(page, "Launch Control").click();
    await button(page, "Daily archive").click();
    await expect(page.getByText(/First \d+\/700/)).toBeVisible();
    await capture(page, device, "daily-archive");
    const received = await context.newPage();
    await motionless(received);
    await received.goto(link);
    await expect(
      received.getByRole("heading", { name: "Received Wormhole" }),
    ).toBeVisible();
    await capture(received, device, "received-wormhole");
    await button(received, "Launch Wormhole").click();
    await play(received, true);
    await capture(received, device, "wormhole-result");
    await received.close();
    await page.reload();
    await expect(button(page, /^Launch expedition/)).toBeEnabled();
    await prepare(page);
    await capture(page, device, "offline-ready");
    const download = page.waitForEvent("download");
    await button(page, /^Export flight data/).click();
    const backup = await (await download).path();
    await page
      .getByLabel("Choose a flight export")
      .setInputFiles({
        name: "quasarity-flight-data.json",
        mimeType: "application/json",
        buffer: readFileSync(backup),
      });
    await expect(
      page.getByRole("heading", { name: "Import preview" }),
    ).toBeVisible();
    await capture(page, device, "import-preview");
    await page.close();
    const reopened = await context.newPage();
    await motionless(reopened);
    await context.setOffline(true);
    await reopened.goto(origin);
    await button(reopened, /^Launch expedition/).click();
    await button(reopened, /^Begin expedition/).click();
    await expect(
      reopened.getByLabel("YOUR ANSWER", { exact: true }),
    ).toBeVisible();
    await expect(reopened.getByText(/You’re offline/)).toBeVisible();
    await capture(reopened, device, "offline-reopen");
    await context.setOffline(false);
    fixture.edition = 1;
    await reopened.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update();
    });
    await expect(
      reopened.getByText("Application update available."),
    ).toBeVisible();
    await expect(button(reopened, "Apply update")).toBeDisabled();
    await capture(reopened, device, "update-waiting");
    await context.close();

    fixture.edition = 0;
    const historyContext = await browser.newContext(
      device === "mobile"
        ? devices["Pixel 7"]
        : { viewport: { width: 1440, height: 1000 } },
    );
    const historical = await historyContext.newPage();
    await initial(historical);
    await seedHistory(historical);
    await historical.reload();
    await button(historical, "Flight Log").click();
    await historical.locator(".history-row").click();
    await expect(historical.locator(".report-score strong")).toHaveText("700");
    await capture(historical, device, "historical-report");
    await historyContext.close();
  }
} finally {
  await browser.close();
  await fixture.close();
}
