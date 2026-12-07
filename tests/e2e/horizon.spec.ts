import { expect, test, type Page } from "@playwright/test";
import bundle from "../../data/generated/content-4.json" with { type: "json" };

test.setTimeout(80_000);

const entities = new Map(
  bundle.entities.map((entity) => [entity.id, entity.name]),
);
const questions = new Map(
  bundle.questions.map((question) => [question.prompt, question]),
);
async function ready(page: Page) {
  await expect(
    page.getByRole("button", { name: /^Launch expedition/ }),
  ).toBeEnabled();
}

async function finish(page: Page, correct = false) {
  const prompts: string[] = [];
  for (let index = 0; index < 7; index++) {
    await expect(page.getByLabel("YOUR ANSWER", { exact: true })).toBeVisible();
    const prompt = (
      await page.locator(".question-console h1").innerText()
    ).trim();
    prompts.push(prompt);
    if (correct) {
      const question = questions.get(prompt)!;
      await page
        .getByLabel("YOUR ANSWER", { exact: true })
        .fill(entities.get(question.answerIds[0])!);
      await page.getByRole("button", { name: "Submit answer" }).click();
      await expect(
        page.getByText("ANSWER CONFIRMED", { exact: true }),
      ).toBeVisible();
    } else {
      await page.getByRole("button", { name: "Pass this question" }).click();
      await expect(
        page.getByText("QUESTION PASSED", { exact: true }),
      ).toBeVisible();
    }
    const next = page.getByRole("button", {
      name: index === 6 ? /^View expedition report/ : /^Next question/,
    });
    await expect(next).toBeEnabled();
    await next.press("Enter");
  }
  return prompts;
}

test("rolls over at UTC midnight without changing the flight and records the replay in the archive", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-08T23:59:50Z"));
  await page.goto("/");
  await ready(page);
  await page
    .getByRole("button", { name: "Daily Expedition", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Daily Expedition." }),
  ).toBeVisible();
  await expect(
    page.getByText(/2026-12-08 UTC · Your first completion/),
  ).toBeVisible();
  await page.getByRole("button", { name: /^Begin expedition/ }).click();
  await page.clock.setFixedTime(new Date("2026-12-09T00:00:01Z"));
  const first = await finish(page);
  await expect(
    page.getByRole("heading", { name: "First daily completion" }),
  ).toBeVisible();
  await expect(page.getByText(/2026-12-08 UTC · First score/)).toBeVisible();
  await page.getByRole("button", { name: "Replay challenge" }).click();
  await expect(page.getByText(/2026-12-08 UTC · Replay/)).toBeVisible();
  await page.getByRole("button", { name: /^Begin expedition/ }).click();
  expect(await finish(page, true)).toEqual(first);
  await page
    .getByRole("button", { name: "Launch Control", exact: true })
    .click();
  await page.getByRole("button", { name: "Daily archive" }).click();
  const previous = page
    .getByRole("listitem")
    .filter({ has: page.getByText("2026-12-08", { exact: true }) });
  await expect(previous).toContainText(
    /First 0\/700 · Best \d+\/700 · 2 completed/,
  );
  await expect(
    page.getByRole("button", { name: "Open 2026-12-09" }),
  ).toBeEnabled();
});

test("recreates a shared flight and keeps denied clipboard results selectable", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error("denied");
        },
      },
    });
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async () => {
        throw new DOMException("Dismissed", "AbortError");
      },
    });
  });
  await page.goto("/");
  await ready(page);
  await page.getByRole("button", { name: /^Launch expedition/ }).click();
  await page.getByRole("button", { name: /^Begin expedition/ }).click();
  const first = await finish(page);
  await page.getByRole("button", { name: "Share flight report" }).click();
  await expect(page.getByText(/Sharing cancelled/)).toBeVisible();
  await page.getByRole("button", { name: "Copy Wormhole link" }).click();
  await expect(page.getByText(/Select and copy/)).toBeVisible();
  const link = await page.getByLabel("Spoiler-free flight report").inputValue();
  expect(link).toMatch(/#wormhole=[A-Za-z0-9_-]+$/);
  for (const prompt of first) expect(link).not.toContain(prompt);
  const received = await context.newPage();
  await received.goto(link);
  await expect(
    received.getByRole("heading", { name: "Received Wormhole" }),
  ).toBeVisible();
  await expect(received.getByText(/Unverified self-reported/)).toBeVisible();
  await received.getByRole("button", { name: "Launch Wormhole" }).click();
  await received.getByRole("button", { name: /^Begin expedition/ }).click();
  expect(await finish(received)).toEqual(first);
  await expect(
    received.getByRole("heading", { name: "Wormhole comparison" }),
  ).toBeVisible();
  await received.goto("/#wormhole=invalid");
  await expect(
    received.getByText(/malformed or uses unsupported rules/),
  ).toBeVisible();
});

test("previews compatible data, rejects a bad file and publishes a confirmed replacement to other tabs", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await ready(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  const chooser = page.getByLabel("Choose a flight export");
  await chooser.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{bad"),
  });
  await expect(page.getByText(/malformed JSON/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Import preview" }),
  ).toHaveCount(0);
  await chooser.setInputFiles({
    name: "legacy.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"schemaVersion":0,"untimed":true}'),
  });
  await expect(
    page.getByRole("heading", { name: "Import preview" }),
  ).toBeVisible();
  await expect(page.getByLabel("Untimed exploration")).not.toBeChecked();
  const other = await context.newPage();
  await other.goto("/");
  await ready(other);
  await page.getByRole("button", { name: "Replace local progress" }).click();
  await expect(page.getByText(/Imported flight data replaced/)).toBeVisible();
  await expect(page.getByLabel("Untimed exploration")).toBeChecked();
  await expect(
    other.getByText(/Flight data changed in another tab/),
  ).toBeVisible();
});

test("reopens and finishes an expedition entirely offline and recovers the save", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await ready(page);
  await page.getByRole("button", { name: "Offline & installation" }).click();
  await page.getByRole("button", { name: "Prepare offline play" }).click();
  await expect(page.getByText(/^Offline ready ·/)).toBeVisible({
    timeout: 20_000,
  });
  const origin = new URL(page.url()).origin;
  await page.close();
  await context.setOffline(true);
  const reopened = await context.newPage();
  await reopened.goto(origin);
  await ready(reopened);
  await reopened.getByRole("button", { name: /^Launch expedition/ }).click();
  await reopened.getByRole("button", { name: /^Begin expedition/ }).click();
  await finish(reopened, true);
  await expect(
    reopened.getByRole("heading", { name: "Flight complete." }),
  ).toBeVisible();
  await reopened.reload();
  await ready(reopened);
  const log = reopened.getByRole("button", { name: "Flight Log" });
  await expect(log).toBeEnabled();
  await log.press("Enter");
  await expect(
    reopened.getByRole("heading", { name: "Flight Log" }),
  ).toBeVisible();
  await expect(reopened.locator(".history-row")).toHaveCount(1);
  await reopened
    .getByRole("button", { name: "Launch Control", exact: true })
    .click();
  await reopened.getByRole("button", { name: /Open Observatory/ }).click();
  await expect(
    reopened.getByRole("heading", { name: /Open the Observatory/ }),
  ).toBeVisible();
});

test("loads the compact current bank without historical bundles on cold startup", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) =>
    requests.push(new URL(request.url()).pathname),
  );
  await page.goto("/");
  await ready(page);
  const active = requests.filter((path) =>
    /^\/data\/content-4\..+\.qz$/.test(path),
  );
  expect(new Set(active).size).toBe(1);
  expect(
    requests.some((path) =>
      /^\/data\/(?:content-[123]|history-index)\..+\.qz$/.test(path),
    ),
  ).toBe(false);
  const bytes = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .reduce(
        (total, entry) =>
          total + (entry as PerformanceResourceTiming).transferSize,
        0,
      ),
  );
  expect(bytes).toBeLessThan(2_800_000);
});
