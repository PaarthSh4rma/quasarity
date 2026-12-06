import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  answerFor,
  firstQuestion,
  installCareerFixture,
} from "./voyager-fixtures";

const launch = async (page: Page) => {
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await page.getByRole("button", { name: "Begin expedition" }).click();
};
const ready = (page: Page) =>
  expect(
    page.getByRole("button", { name: /^Launch expedition/ }),
  ).toBeEnabled();
const nav = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const axe = async (page: Page) => {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
};

test("migrates career, assigns an unlocked craft and pins the ship on the flight", async ({
  page,
}) => {
  await page.goto("/");
  await ready(page);
  await installCareerFixture(page);
  await ready(page);
  await nav(page, "Star Atlas").click();
  await expect(
    page.getByText("Current frontier", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Solar Voyager" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Interstellar Explorer/ }).click();
  await expect(
    page.getByRole("heading", { name: "Interstellar Explorer" }),
  ).toBeVisible();
  await axe(page);

  await nav(page, "Hangar").click();
  await page.getByRole("button", { name: /Pulsar Locked/ }).click();
  await expect(nav(page, "Assign Pulsar")).toHaveCount(0);
  await page.getByRole("button", { name: /Voyager Available/ }).click();
  await nav(page, "Assign Voyager").click();
  await expect(
    page.getByText("Assigned spacecraft", { exact: true }),
  ).toBeVisible();
  await axe(page);
  await page.reload();
  await ready(page);
  await launch(page);
  await expect(page.locator(".flight-ship-name")).toHaveText("Voyager");
  await expect(
    page.getByRole("progressbar", { name: "Flight propulsion" }),
  ).toHaveAttribute("aria-valuemax", "700");
  await nav(page, "Hangar").click();
  await page.getByRole("button", { name: /Pathfinder Available/ }).click();
  await nav(page, "Assign Pathfinder").click();
  await expect(
    page.getByText("Spacecraft assigned for your next expedition."),
  ).toBeVisible();
  await nav(page, "Launch Control").click();
  await page.getByRole("button", { name: /^Resume expedition/ }).click();
  await expect(page.locator(".flight-ship-name")).toHaveText("Voyager");
});

test("opens source-backed discoveries and shows correctness separately from rarity", async ({
  page,
}) => {
  await page.goto("/");
  await ready(page);
  await installCareerFixture(page);
  await ready(page);
  await nav(page, "Discovery Codex").click();
  const name = answerFor(firstQuestion);
  await page.getByRole("searchbox").fill(name);
  await page.getByLabel("Best recorded rarity").selectOption("Common");
  await page.locator(".codex-entry button").first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeFocused();
  await expect(page.getByText("Best recorded flagship rarity")).toBeVisible();
  await expect(
    page.getByRole("definition").filter({ hasText: "Common · 20" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /HELCOM/ })).toBeVisible();
  await axe(page);
  await page.getByRole("button", { name: /Back to Discovery Codex/ }).click();
  await expect(page.locator(".codex-entry button").first()).toBeFocused();
  await nav(page, "Knowledge profile").click();
  await expect(page.getByRole("heading", { name: "By subject" })).toBeVisible();
  await expect(page.getByText("Limited sample").first()).toBeVisible();
  await page.getByRole("button", { name: /Mission patches/ }).click();
  await expect(
    page.getByRole("heading", { name: "First Light" }),
  ).toBeVisible();
  await expect(
    page
      .locator(".patch-list [data-earned=true]")
      .getByRole("heading", { name: "Perfect Orbit" }),
  ).toBeVisible();
  await expect(
    page
      .locator(".patch-list [data-earned=false]")
      .getByRole("heading", { name: "The Impossible Flight" }),
  ).toBeVisible();
  await axe(page);
});

test("persists independent audio and motion preferences and fits a shortened viewport", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await ready(page);
  await nav(page, "Settings").click();
  await expect(page.getByLabel(/Sound effects/)).not.toBeChecked();
  await page.getByLabel(/Sound effects/).check();
  await page.getByLabel(/Reduce motion/).check();
  await page.reload();
  await ready(page);
  await nav(page, "Settings").click();
  await expect(page.getByLabel(/Sound effects/)).toBeChecked();
  await expect(page.getByLabel(/Reduce motion/)).toBeChecked();
  await page.getByRole("checkbox", { name: "Untimed exploration" }).check();
  await nav(page, "Launch Control").click();
  await launch(page);
  const input = page.getByLabel("YOUR ANSWER", { exact: true });
  await expect(input).toBeFocused();
  const prompt = (await page.locator(".question-console h1").textContent())!;
  await page.setViewportSize({ width: 320, height: 438 });
  await expect(input).toBeFocused();
  await input.fill(answerFor(prompt, true));
  await input.press("Enter");
  await expect(
    page.getByText("ANSWER CONFIRMED", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".voyager-reveal")).toHaveAttribute(
    "data-tone",
    "quasar",
  );
  expect(
    await page
      .locator(".quasar-burst")
      .evaluate((node) => getComputedStyle(node).animationName),
  ).toBe("none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
