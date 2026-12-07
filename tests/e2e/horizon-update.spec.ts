import { expect, test } from "@playwright/test";
import { releaseFixture } from "../../tools/qa/horizon-release-fixture.mjs";

test("preserves the verified release on a corrupt update, waits for the flight and applies a complete update", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium");
  test.setTimeout(85_000);
  const fixture = await releaseFixture();
  const { origin } = fixture;
  try {
    await page.goto(origin);
    await page.getByRole("button", { name: "Offline & installation" }).click();
    await page.getByRole("button", { name: "Prepare offline play" }).click();
    await expect(page.getByText(/^Offline ready ·/)).toBeVisible({
      timeout: 20_000,
    });
    fixture.edition = 1;
    fixture.corrupt = true;
    await page.evaluate(async () => {
      const worker = await navigator.serviceWorker.ready;
      await worker.update();
    });
    await expect.poll(() => fixture.failures).toBeGreaterThan(0);
    await expect
      .poll(() =>
        page.evaluate(
          async () => !(await navigator.serviceWorker.ready).installing,
        ),
      )
      .toBe(true);
    await expect(page.getByText("Application update available.")).toHaveCount(
      0,
    );
    await context.setOffline(true);
    await page.reload();
    await expect(
      page.getByRole("button", { name: /^Launch expedition/ }),
    ).toBeEnabled();
    await context.setOffline(false);
    await page.getByRole("button", { name: /^Launch expedition/ }).click();
    await page.getByRole("button", { name: /^Begin expedition/ }).click();
    fixture.edition = 2;
    fixture.corrupt = false;
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update();
    });
    await expect(page.getByText("Application update available.")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Apply update" }),
    ).toBeDisabled();
    await expect(page.getByText(/Finish the current expedition/)).toBeVisible();
    for (let index = 0; index < 7; index++) {
      await page.getByRole("button", { name: "Pass this question" }).click();
      await page
        .getByRole("button", {
          name: index === 6 ? /View expedition report/ : /Next question/,
        })
        .click();
    }
    const other = await context.newPage();
    await other.goto(origin);
    await expect(
      other.getByRole("button", { name: /^Launch expedition/ }),
    ).toBeEnabled();
    await page.getByRole("button", { name: "Apply update" }).click();
    await expect(
      page.getByText(/Close the other QUASARITY tabs/),
    ).toBeVisible();
    await other.close();
    await page.getByRole("button", { name: "Apply update" }).click();
    await expect(
      page.getByRole("button", { name: /^Launch expedition/ }),
    ).toBeEnabled({ timeout: 15_000 });
    await expect(page.getByText("Application update available.")).toHaveCount(
      0,
    );
    const caches = await page.evaluate(() => window.caches.keys());
    expect(caches).toContain("quasarity-app-test-update-2");
    expect(caches).not.toContain("quasarity-app-test-update-1");
  } finally {
    await fixture.close();
  }
});
