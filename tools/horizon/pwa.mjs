import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const output = "apps/web/out";
const pins = JSON.parse(readFileSync("apps/web/lib/content-pins.json", "utf8"));
const worker = readFileSync("tools/horizon/worker.js", "utf8");
const hash = (body) => createHash("sha256").update(body).digest("hex");
const pinned = (id) => `/data/${id}.${pins[id].sha256}.qz`;
const hashPaths = (urls) =>
  Object.fromEntries(
    urls.map((url) => [
      url,
      hash(
        readFileSync(join(output, url === "/" ? "index.html" : url.slice(1))),
      ),
    ]),
  );
const application = hashPaths([
  "/",
  "/manifest.webmanifest",
  "/icons/quasarity-192.png",
  "/icons/quasarity-512.png",
  "/icons/quasarity-maskable.png",
  "/data-attribution.html",
  "/data/attribution.css",
  ...readdirSync(join(output, "_next/static"), { recursive: true })
    .filter((file) => /\.(js|css|woff2)$/.test(file))
    .sort()
    .map((file) => "/_next/static/" + file),
]);
const history = hashPaths(
  ["content-1", "content-2", "content-3"].flatMap((version) => [
    pinned(version),
    `/data/${version}.json`,
  ]),
);
const packed = hashPaths([pinned("content-4"), pinned("history-index")]);
const fallback = hashPaths([
  "/data/content-4.json",
  "/data/history-index.json",
]);
const assets = { application, packed, fallback, history };
const release = hash(JSON.stringify(assets) + worker).slice(0, 20);
writeFileSync(
  join(output, "sw.js"),
  `const RELEASE = ${JSON.stringify(release)};\nconst ASSETS = ${JSON.stringify(assets)};\n${worker}`,
);
writeFileSync(
  join(output, "release.json"),
  JSON.stringify({ release, content: pins["content-4"].checksum }) + "\n",
);
console.log(`Prepared QUASARITY offline release ${release}`);
