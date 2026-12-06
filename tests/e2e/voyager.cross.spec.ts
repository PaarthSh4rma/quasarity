import { expect, test } from "@playwright/test";
import { answerFor } from "./voyager-fixtures";

test("plays a real flagship round with keyboard input and reloads its discovery", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("checkbox", { name: "Untimed exploration" }).check();
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await page.getByRole("button", { name: /^Begin expedition/ }).click();
  const prompt = (await page.locator(".question-console h1").textContent())!;
  const name = answerFor(prompt, true);
  const input = page.getByLabel("YOUR ANSWER", { exact: true });
  await expect(input).toBeFocused();
  await input.fill(name);
  await input.press("Enter");
  await expect(
    page.getByText("ANSWER CONFIRMED", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".voyager-reveal")).toHaveAttribute(
    "data-tone",
    "quasar",
  );
  await page.reload();
  await page.getByRole("button", { name: /^Resume expedition/ }).click();
  await expect(page.locator(".reveal-main h2")).toHaveText(name);
  await page
    .getByRole("button", { name: "Discovery Codex", exact: true })
    .click();
  await page.locator(".codex-entry button").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await page.getByRole("button", { name: "Star Atlas", exact: true }).click();
  await page.getByRole("button", { name: /Quasar Locked/ }).click();
  await expect(
    page.getByRole("heading", { name: "Quasar", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hangar", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /Pathfinder Assigned/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel(/Reduce motion/).check();
  await page.reload();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(page.getByLabel(/Reduce motion/)).toBeChecked();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
