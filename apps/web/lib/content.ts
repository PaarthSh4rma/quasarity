import {
  CONTENT_VERSION,
  type ContentVersion,
} from "@outlier/knowledge-schema";
import {
  hasContent,
  registerContent,
  registerHistoricalIndex,
} from "@outlier/question-engine";
import pins from "./content-pins.json";

type Asset = keyof typeof pins;
export function packedContentPath(asset: Asset) {
  return `/data/${asset}.${pins[asset].sha256}.qz`;
}

export class ContentUnavailable extends Error {
  constructor(asset: string, options?: ErrorOptions) {
    super(
      `The ${asset} bundle is unavailable. Reconnect and retry to load the original records.`,
      options,
    );
    this.name = "ContentUnavailable";
  }
}
const downloads = new Map<Asset, Promise<void>>();

async function load(asset: Asset) {
  try {
    const compressed = typeof DecompressionStream === "function";
    const response = await fetch(
      compressed ? packedContentPath(asset) : `/data/${asset}.json`,
    );
    if (!response.ok || !response.body)
      throw new Error(`HTTP ${response.status}`);
    const stream = compressed
      ? response.body.pipeThrough(new DecompressionStream("gzip"))
      : response.body;
    const bytes = await new Response(stream).arrayBuffer();
    if (crypto.subtle) {
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      const sha = Array.from(hash, (part) =>
        part.toString(16).padStart(2, "0"),
      ).join("");
      if (sha !== pins[asset].sha256)
        throw new Error("Content checksum mismatch");
    }
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    if (asset === "history-index") {
      for (const version of ["content-1", "content-2", "content-3"] as const)
        registerHistoricalIndex(version, raw[version]);
    } else registerContent(asset, raw);
  } catch (error) {
    throw new ContentUnavailable(asset, { cause: error });
  }
}

function loadOnce(asset: Asset) {
  let pending = downloads.get(asset);
  if (!pending) {
    pending = load(asset).catch((error) => {
      downloads.delete(asset);
      throw error;
    });
    downloads.set(asset, pending);
  }
  return pending;
}

export async function ensureContent(version: ContentVersion = CONTENT_VERSION) {
  await Promise.all([
    hasContent(version) ? null : loadOnce(version),
    version === "content-1" && !hasContent("content-2")
      ? loadOnce("content-2")
      : null,
  ]);
}
export function ensureHistoricalIndex() {
  return loadOnce("history-index");
}
