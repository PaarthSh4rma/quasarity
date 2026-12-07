import { chromium, devices } from "playwright";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const baseline = {
  label: "voyager",
  url: "http://127.0.0.1:4187",
  out: process.argv[2],
};
const current = {
  label: "horizon",
  url: "http://127.0.0.1:4189",
  out: "apps/web/out",
};
if (!baseline.out) throw new Error("Pass the frozen baseline export directory");
const scenarios = [
  baseline,
  current,
  { ...baseline, label: "voyagerGzip", url: "http://127.0.0.1:4191" },
  { ...current, label: "horizonGzip", url: "http://127.0.0.1:4193" },
];

const bundle = JSON.parse(readFileSync("data/generated/content-4.json"));
const entities = new Map(bundle.entities.map((e) => [e.id, e]));
const questions = new Map(bundle.questions.map((q) => [q.prompt, q]));
const browser = await chromium.launch();

function percent(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * p) - 1] ?? null;
}

function assetSizes(dir) {
  const sums = {
    js: { bytes: 0, gzipBytes: 0 },
    css: { bytes: 0, gzipBytes: 0 },
  };
  for (const name of readdirSync(dir, { recursive: true })) {
    const ext = name.split(".").at(-1);
    if (name.startsWith("_next/") && (ext === "js" || ext === "css")) {
      const data = readFileSync(join(dir, name));
      sums[ext].bytes += data.length;
      sums[ext].gzipBytes += gzipSync(data).length;
    }
  }
  return sums;
}

async function sample(scenario, throttled) {
  const context = await browser.newContext({ ...devices["Pixel 7"] });
  const page = await context.newPage();
  page.setDefaultTimeout(75_000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Performance.enable");
  if (throttled) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 120,
      downloadThroughput: 625_000,
      uploadThroughput: 187_500,
      connectionType: "cellular4g",
    });
  }
  await page.addInitScript(() => {
    const observed = (window.quasarityPerf = {
      lcp: 0,
      cls: 0,
      events: [],
      frames: [],
    });
    let first = 0;
    let previous = 0;
    let shiftWindow = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) observed.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        if (
          !previous ||
          entry.startTime - previous > 1000 ||
          entry.startTime - first > 5000
        ) {
          shiftWindow = 0;
          first = entry.startTime;
        }
        previous = entry.startTime;
        shiftWindow += entry.value;
        observed.cls = Math.max(observed.cls, shiftWindow);
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (entry.interactionId) observed.events.push(entry.duration);
    }).observe({ type: "event", durationThreshold: 16, buffered: true });
  });

  try {
    await page.goto(scenario.url, { waitUntil: "commit" });
    const launch = page.getByRole("button", { name: /^Launch expedition/ });
    await launch.and(page.locator(":enabled")).waitFor({ state: "visible" });
    const ready = await page.evaluate(() => performance.now());
    await launch.click();
    await page.getByRole("button", { name: /^Begin expedition/ }).click();
    const prompt = (
      await page.locator(".question-console h1").textContent()
    ).trim();
    const firstPromptMs = await page.evaluate(() => performance.now());
    const q = questions.get(prompt);
    if (!q) throw new Error("No answer candidates for " + prompt);
    const bestId = [...q.answerIds].sort(
      (a, b) => q.priors[b] - q.priors[a],
    )[0];
    const input = page.getByLabel("YOUR ANSWER", { exact: true });
    await input.fill(entities.get(bestId).name);
    await page.evaluate(() => {
      let previous;
      function sample(now) {
        if (previous !== undefined)
          window.quasarityPerf.frames.push(now - previous);
        previous = now;
        if (window.quasarityPerf.frames.length < 32)
          requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
    await input.press("Enter");
    await page.getByText("ANSWER CONFIRMED", { exact: true }).waitFor();
    await page.waitForFunction(() => window.quasarityPerf.frames.length === 32);
    const captured = await page.evaluate(() => ({
      ...window.quasarityPerf,
      registryMs: performance.getEntriesByName("outlier-content-registry")[0]
        ?.duration,
      resources: [
        ...performance.getEntriesByType("navigation"),
        ...performance.getEntriesByType("resource"),
      ].map((r) => ({
        path: new URL(r.name).pathname,
        startMs: Math.round(r.startTime),
        responseStartMs: Math.round(r.responseStart),
        elapsedMs: Math.round(r.duration),
        transferBytes: r.transferSize,
        encodedBytes: r.encodedBodySize,
        decodedBytes: r.decodedBodySize,
      })),
    }));
    const { metrics } = await cdp.send("Performance.getMetrics");
    return {
      lcpMs: captured.lcp,
      cls: captured.cls,
      readyMs: ready,
      registryMs: captured.registryMs,
      firstPromptMs,
      initialTransferBytes: captured.resources.reduce(
        (bytes, item) => bytes + item.transferBytes,
        0,
      ),
      waterfall: captured.resources,
      longestObservedInteractionMs: Math.max(0, ...captured.events),
      observedInteractionEntries: captured.events.length,
      revealFrameP95Ms: percent(captured.frames, 0.95),
      revealFramesOver25Ms: captured.frames.filter((value) => value > 25)
        .length,
      jsHeapUsedBytes: metrics.find(
        (metric) => metric.name === "JSHeapUsedSize",
      )?.value,
    };
  } finally {
    await context.close();
  }
}

try {
  const results = {};
  for (const scenario of scenarios) {
    const conditions = {};
    for (const throttled of [true]) {
      const samples = [];
      const label = throttled ? "throttled" : "unthrottled";
      for (let i = 0; i < 3; i++) {
        samples.push(await sample(scenario, throttled));
        const { waterfall, ...summary } = samples.at(-1);
        console.log(
          scenario.label,
          label,
          i + 1,
          summary,
          waterfall.length + " resources",
        );
      }
      conditions[label] = {
        samples,
        median: Object.fromEntries(
          Object.keys(samples[0])
            .filter((key) => key !== "waterfall")
            .map((key) => [
              key,
              percent(
                samples.map((sample) => sample[key]),
                0.5,
              ),
            ]),
        ),
      };
    }
    results[scenario.label] = {
      assets: assetSizes(scenario.out),
      ...conditions,
    };
    writeFileSync(
      "docs/measurements/v040-mobile-performance.json",
      JSON.stringify(
        {
          scope:
            "Fresh cache-disabled Chromium Pixel 7 contexts. The gzip servers compress HTTP text. The .qz bank is precompressed in both profiles. Transfer includes navigation and resource timing entries through the first reveal.",
          environment: {
            browser: browser.version(),
            node: process.version,
            arch: process.arch,
            platform: process.platform,
          },
          throttle: {
            cpuSlowdown: 4,
            latencyMs: 120,
            downloadMbps: 5,
            uploadMbps: 1.5,
          },
          timings: results,
        },
        null,
        2,
      ) + "\n",
    );
  }
} finally {
  await browser.close();
}
