import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import bundle from "../../data/generated/questions.json" with { type: "json" };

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
  await home(page);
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
    path: `docs/screenshots/${info.project.name}-launch.png`,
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
    path: `docs/screenshots/${info.project.name}-gameplay.png`,
    fullPage: true,
  });
  for (let i = 0; i < 7; i++) {
    if (i === 0) await page.context().setOffline(true);
    await correct(page);
    if (i === 0) await page.context().setOffline(false);
    if (i === 0)
      await page.screenshot({
        path: `docs/screenshots/${info.project.name}-reveal.png`,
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
  await expect(page.locator(".report-score strong")).toHaveText("700");
  await expect(page.locator(".report-round")).toHaveCount(7);
  await audit(page);
  await page.screenshot({
    path: `docs/screenshots/${info.project.name}-report.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Share flight report" }).click();
  await expect(
    page.getByRole("textbox", { name: "Spoiler-free flight report" }),
  ).toContainText("700/700");
  await page
    .getByRole("button", { name: "Discovery Codex", exact: true })
    .click();
  await expect(page.locator(".codex-entry")).toHaveCount(7);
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
  await expect(page.locator(".telemetry-score strong")).toHaveText("0/ 700");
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
  expect((await download).suggestedFilename()).toBe("outlier-flight-data.json");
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
  await expect(page.getByRole("status")).toHaveText("Device data reset.");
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
