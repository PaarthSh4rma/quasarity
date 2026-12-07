import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const digest = (body) => createHash("sha256").update(body).digest("hex");
const versions = ["content-1", "content-2", "content-3", "content-4"];
const base = "apps/web/lib/content-pins.json";
const output = process.argv.includes("--dev")
  ? "apps/web/public/data"
  : "apps/web/out/data";
const assets = new Map();
const historical = {};
const pins = {};
for (const version of versions) {
  const folder = version === "content-1" ? "bundles" : "generated";
  const body = readFileSync(`data/${folder}/${version}.json`);
  const bundle = JSON.parse(body);
  assets.set(version, body);
  pins[version] = {
    sha256: digest(body),
    checksum: bundle.checksum ?? digest(body),
  };
  if (version !== "content-4") {
    historical[version] = Object.fromEntries(
      bundle.questions.map((question) => {
        const ranks = question.answers
          ? question.answers.map(({ id, prominence }) => [id, prominence])
          : question.answerIds.map((id) => [id, question.priors[id]]);
        const ranked = ranks.filter(([, rank]) => rank != null);
        return [
          question.id,
          [
            question.category,
            new Set(ranked.map(([, rank]) => rank)).size >= 2
              ? ranked.map(([id]) => id)
              : [],
          ],
        ];
      }),
    );
  }
}
const summaries = Buffer.from(JSON.stringify(historical));
assets.set("history-index", summaries);
pins["history-index"] = { sha256: digest(summaries) };
const expected = JSON.stringify(pins, null, 2) + "\n";
if (process.argv.includes("--write-pins")) {
  writeFileSync(base, expected);
} else {
  if (readFileSync(base, "utf8") !== expected)
    throw new Error("Content pins differ from checked-in release");
  mkdirSync(output, { recursive: true });
  for (const [version, body] of assets) {
    writeFileSync(
      join(output, `${version}.${digest(body)}.qz`),
      gzipSync(body, { level: 9 }),
    );
  }
  writeFileSync(join(output, "content-1.json"), assets.get("content-1"));
  writeFileSync(join(output, "history-index.json"), summaries);
  console.log("Packed immutable gameplay and archive bundles");
}
