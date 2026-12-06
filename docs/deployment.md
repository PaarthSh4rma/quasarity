# Deployment

The app is a static Next.js export. No server secrets, database service, account provider or environment variables are required.

```sh
npm ci
npm run check
npm run build
npm run preview
# http://127.0.0.1:4177
```

Upload apps/web/out to a static host supporting clean URLs and the generated `_headers` format (for example, Cloudflare Pages or Netlify). Build command: `npm run build`; publish directory: `apps/web/out`. The root route is supported; serving under a repository subpath requires an explicit Next.js basePath and a rebuild. Do not run `next start` on an exported build.

The post-build script hashes inline hydration scripts and emits a CSP permitting only same-origin scripts plus those hashes. Styles permit inline properties for deterministic progress rendering; no eval permission, external scripts or broad wildcard sources are added. Headers also disable framing, MIME sniffing, camera, microphone and geolocation. The local preview applies the generated headers so browser tests exercise the policy. For hosts without `_headers` support, translate those exact directives to their configuration and verify again.

Use HTTPS in production. Do not add long-lived immutable caching to HTML or `_headers`; hashed `_next/static` assets can be cached immutably. No service worker is included, so no offline-install/update promises apply.

Publishing this repository does not deploy the game to a hosting service. No paid infrastructure is required or provisioned.
