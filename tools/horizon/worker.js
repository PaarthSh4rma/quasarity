/* global RELEASE, ASSETS */
const family = "quasarity-app-";
const applicationCache = family + RELEASE;
const historyCache = "quasarity-history-v1";
const essentials = {
  ...ASSETS.application,
  ...(typeof DecompressionStream === "function"
    ? ASSETS.packed
    : ASSETS.fallback),
};

async function checkedDownload(url, expected) {
  const response = await fetch(
    new Request(new URL(url, self.location.origin), {
      cache: "reload",
      credentials: "same-origin",
      redirect: "error",
    }),
  );
  if (!response.ok || response.type === "opaque")
    throw new Error("Offline asset unavailable");
  const bytes = await response.clone().arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const actual = Array.from(digest, (part) =>
    part.toString(16).padStart(2, "0"),
  ).join("");
  if (actual !== expected)
    throw new Error("Offline asset integrity check failed");
  return response;
}

async function prepare() {
  const cache = await caches.open(applicationCache);
  await Promise.all(
    Object.entries(essentials).map(async ([url, expected]) => {
      if (!(await cache.match(url)))
        await cache.put(url, await checkedDownload(url, expected));
    }),
  );
}
async function ready() {
  const cache = await caches.open(applicationCache);
  const files = await Promise.all(
    Object.keys(essentials).map((url) => cache.match(url)),
  );
  return files.every(Boolean);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    prepare().catch(async (error) => {
      await caches.delete(applicationCache);
      throw error;
    }),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const versions = (await caches.keys()).filter(
        (key) => key.startsWith(family) && key !== applicationCache,
      );
      await Promise.all(versions.slice(0, -1).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

async function appResponse(url, expected) {
  const cache = await caches.open(applicationCache);
  const hit = await cache.match(url);
  if (hit) return hit;
  const old = url.startsWith("/_next/") ? await caches.match(url) : null;
  if (old) return old;
  const response = await checkedDownload(url, expected);
  await cache.put(url, response.clone());
  return response;
}

async function archiveResponse(url) {
  const cache = await caches.open(historyCache);
  const hit = await cache.match(url);
  if (hit) return hit;
  const response = await checkedDownload(url, ASSETS.history[url]);
  await cache.put(url, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const path =
    request.mode === "navigate" &&
    (url.pathname === "/" || url.pathname === "/index.html")
      ? "/"
      : url.pathname;
  if (Object.hasOwn(essentials, path)) {
    event.respondWith(
      appResponse(path, essentials[path]).catch(
        () =>
          new Response(
            "QUASARITY has not finished offline preparation. Reconnect and try again.",
            {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            },
          ),
      ),
    );
  } else if (!url.search && Object.hasOwn(ASSETS.history, path)) {
    event.respondWith(
      archiveResponse(path).catch(
        () => new Response("Original archive unavailable", { status: 503 }),
      ),
    );
  } else if (path.startsWith("/_next/static/")) {
    event.respondWith(caches.match(path).then((hit) => hit ?? fetch(request)));
  }
});

async function savedFlightIsActive() {
  return new Promise((resolve) => {
    const open = indexedDB.open("outlier-flight", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("player");
    open.onerror = open.onblocked = () => resolve(true);
    open.onsuccess = () => {
      const database = open.result;
      try {
        const transaction = database.transaction("player", "readonly");
        const read = transaction.objectStore("player").get("current");
        read.onsuccess = () =>
          resolve(
            !!(
              read.result?.mission && read.result.mission.phase !== "complete"
            ),
          );
        read.onerror = transaction.onabort = () => resolve(true);
        transaction.oncomplete = () => database.close();
      } catch {
        database.close();
        resolve(true);
      }
    };
  });
}

self.addEventListener("message", (event) => {
  const port = event.ports[0];
  if (
    !port ||
    event.source?.type !== "window" ||
    new URL(event.source.url).origin !== self.location.origin
  )
    return;
  event.waitUntil(
    (async () => {
      try {
        if (event.data?.type === "status") {
          port.postMessage({ ready: await ready(), release: RELEASE });
        } else if (event.data?.type === "repair") {
          await prepare();
          port.postMessage({ ready: await ready(), release: RELEASE });
        } else if (event.data?.type === "apply") {
          const windows = await self.clients.matchAll({
            type: "window",
            includeUncontrolled: true,
          });
          if (windows.length !== 1 || windows[0].id !== event.source.id) {
            port.postMessage({
              reason:
                "Close the other QUASARITY tabs before applying the update.",
            });
          } else if (await savedFlightIsActive()) {
            port.postMessage({
              reason: "Finish the saved expedition before applying the update.",
            });
          } else if (!(await ready())) {
            port.postMessage({
              reason:
                "The new release is incomplete. Reconnect and check for updates again.",
            });
          } else {
            port.postMessage({ ready: true, release: RELEASE });
            await self.skipWaiting();
          }
        }
      } catch {
        port.postMessage({
          reason:
            "Offline preparation could not finish. Reconnect and try again.",
        });
      }
    })(),
  );
});
