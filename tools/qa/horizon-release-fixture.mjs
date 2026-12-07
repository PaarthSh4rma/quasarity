import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

export async function releaseFixture(directory = "apps/web/out") {
  const root = resolve(directory);
  const previous = await readFile(resolve(root, "sw.js"), "utf8");
  const headers = Object.fromEntries(
    (await readFile(resolve(root, "_headers"), "utf8"))
      .split("\n")
      .filter((line) => line.startsWith("  "))
      .map((line) => {
        const [name, ...value] = line.trim().split(":");
        return [name, value.join(":").trim()];
      }),
  );
  const fixture = { edition: 0, corrupt: false, failures: 0 };
  const types = {
    ".js": "application/javascript",
    ".html": "text/html",
    ".css": "text/css",
    ".png": "image/png",
    ".webmanifest": "application/manifest+json",
  };
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost").pathname;
    const path = resolve(root, "." + (url === "/" ? "/index.html" : url));
    if (!path.startsWith(root + sep)) {
      response.writeHead(404).end();
      return;
    }
    try {
      let body;
      if (url === "/sw.js") {
        body = fixture.edition
          ? previous.replace(
              /const RELEASE = "[a-f0-9]+";/,
              `const RELEASE = "test-update-${fixture.edition}";`,
            )
          : previous;
      } else if (fixture.corrupt && url.endsWith(".qz")) {
        body = Buffer.from("incomplete archive");
        fixture.failures++;
      } else body = await readFile(path);
      response
        .writeHead(200, {
          ...headers,
          "Content-Type": types[extname(path)] ?? "application/octet-stream",
          "Cache-Control": "no-store",
        })
        .end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Preview address unavailable");
  return Object.assign(fixture, {
    origin: `http://127.0.0.1:${address.port}`,
    async close() {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
    },
  });
}
