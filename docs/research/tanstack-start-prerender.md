# TanStack Start static prerendering: how it works and what it emits

Research for issue #3. Checked 2026-11-28.

## Versions pinned

Taken from the npm registry (`npm view <pkg> version`) on 2026-11-28:

| Package | Version |
| --- | --- |
| `@tanstack/react-start` | 1.169.7 (published 2026-11-19) |
| `@tanstack/react-router` | 1.170.46 (exact dep of react-start 1.169.7) |
| `@tanstack/start-plugin-core` | 1.172.0 (exact dep of react-start 1.169.7; holds the prerender code) |
| `vite` | 8.4.0 (react-start peer: `vite >=8.0.0`) |
| `@vitejs/plugin-react` | 6.3.0 |
| `react` / `react-dom` | 19.3.1 |
| `wrangler` | 4.169.0 (latest, not exercised here) |
| `@cloudflare/vite-plugin` | 1.70.2 (latest; **not needed** for this site, see below) |

Docs and source read at TanStack/router `main` commit [`10b22c2`](https://github.com/TanStack/router/tree/10b22c276ea785fcc9cc051011a4a1541ec2d0b4) (2026-11-27). The behaviour below was also checked against the installed `@tanstack/start-plugin-core@1.172.0` `dist/esm` files.

## Evidence method

I built a throwaway project (not committed) with the versions above. It had `src/routes/{-$locale}/index.tsx`, `projects.tsx` and `404.tsx`, plus a root route with `head()`, `HeadContent` and `Scripts`. I ran `vite build` with several prerender configs. Then I served `dist/client` from a small static server that copies Cloudflare's `404-page` behaviour, and loaded pages in Playwright to check hydration. I also served both output layouts with `wrangler dev` (4.169.0, assets-only, no `main`) and checked status codes and redirects with curl. Every "observed" claim below comes from those runs. The hydration findings in §3 come from the mock server and Playwright, and the routing table in §7 comes from wrangler.

## 1. Enabling prerender, and the config API

Prerender is configured on the `tanstackStart()` Vite plugin (`@tanstack/react-start/plugin/vite`), under `prerender` and `pages` ([Static Prerendering guide](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/static-prerendering.md), [schema.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/schema.ts)).

- `prerender`: `enabled`, `concurrency`, `filter`, `failOnError`, `autoStaticPathsDiscovery`, `maxRedirects`, and the per-page options `outputPath`, `autoSubfolderIndex`, `crawlLinks`, `retryCount`, `retryDelay`, `onSuccess`, `headers`.
- `pages: [{ path, prerender?: {…per-page options}, sitemap?: {…} }]`. Per-page options override the global ones ([prerender.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/prerender.ts)).
- Defaults in code, which differ from the doc example: `concurrency` = `os.cpus().length` (the docs show 14). `retryCount` = 0. `crawlLinks` = true. `autoSubfolderIndex` = true. `failOnError` = true. `autoStaticPathsDiscovery` = true.
- `prerender.enabled` is implied when any `pages[]` entry has `prerender.enabled: true` ([post-build.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/post-build.ts)).

**How pages are found.** The prerenderer starts from three sources: the `pages` list, auto-discovered static routes, and, when `crawlLinks` is on, every `<a href="/…">` in the rendered HTML. The auto-discovery code ([prerender-routes-plugin.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/start-router-plugin/generator-plugins/prerender-routes-plugin.ts)) skips any route whose path contains `$`. **That includes optional params like `{-$locale}`.** It also skips routes that don't pass `component` in `createFileRoute({...})`.

**Observed with a `{-$locale}` route tree:**

- Crawl only (`pages: []`, `crawlLinks: true`): it rendered `/`, then `/projects` and `/de/projects` because Home linked to them. **`/fr`, `/de` and `/fr/projects` were never emitted.** Crawling only reaches what is linked.
- Explicit list: every Page × Locale was emitted. So the **reliable approach is to generate `pages` in `vite.config.ts` from the Locales × Page paths** (for example `['', '/fr', '/de'] × ['/', '/projects', …]`). Keep `crawlLinks` as a safety net, or turn it off for a deterministic build.

**How it runs.** After the client and server builds, the plugin starts `vite.preview()` on the SSR build. It `fetch`es each path from that server and writes the response body into the client output directory ([vite/prerender.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/vite/prerender.ts)). It is real SSR at build time, so loaders and `head()` run with params.

## 2. Output directory and file layout

Pages are written to the **client output directory**, which defaults to `dist/client` (it follows `build.outDir`/`environments.client.build.outDir`, see [output-directory.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/vite/output-directory.ts)). `dist/server/` is also emitted. A static deploy doesn't need it.

`autoSubfolderIndex` is configurable, globally or per page. Observed:

| Path | `autoSubfolderIndex: true` (default) | `autoSubfolderIndex: false` |
| --- | --- | --- |
| `/` | `index.html` | `index.html` |
| `/projects` | `projects/index.html` | `projects.html` |
| `/fr` | `fr/index.html` | `fr.html` |
| `/fr/projects` | `fr/projects/index.html` | `fr/projects.html` |
| `/404` with `outputPath: '/404.html'` | `404.html` | `404.html` |
| `/fr/404` with `outputPath: '/fr/404.html'` | `fr/404.html` | `fr/404.html` |

An `outputPath` that already ends in `.html` is used verbatim. Output paths are checked so they stay inside the client directory.

Other files emitted into `dist/client`: `assets/*.js` (hashed chunks), `sitemap.xml` and **`pages.json`** when the sitemap is enabled (see §6).

## 3. 404.html, per Locale

- **A not-found render cannot be prerendered.** The prerenderer throws when `!res.ok`, and with `failOnError` defaulting to true the build fails. Observed: `pages: [{ path: '/x/y/z', … }]` failed with `Error: Failed to fetch /x/y/z: Not Found`. So a `notFoundComponent` (404 status) can't produce `404.html` ([prerender.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/prerender.ts)).
- **What works:** a real route that returns 200 (here `/{-$locale}/404`), listed as `{ path: '/404', prerender: { outputPath: '/404.html' }, sitemap: { exclude: true } }` and `{ path: '/fr/404', prerender: { outputPath: '/fr/404.html' } … }`. Observed: it emitted `404.html` and `fr/404.html` with a localized `<title>`, `lang="fr"` and `noindex`.
- Cloudflare's `not_found_handling: "404-page"` serves the **nearest** `404.html` with status 404, searching up from the request path ([CF docs](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)). So `fr/404.html` and `de/404.html` give per-Locale 404 pages for `/fr/*` and `/de/*`.
- **Hydration pitfall (observed):** when `404.html` is served at another URL (`/x/y/z`), the client router hydrates against the *real* URL. It doesn't match the prerendered `/404` match. React logs hydration error #418, and the page is re-rendered as the root `notFoundComponent`, which replaced both the localized 404 content and its `<title>`. The 404 UI must therefore come from `notFoundComponent` (root, or the locale layout). It must derive the Locale from the URL, and the `/404` route must render that same component, so the server and client renders match. Another option is a 404 page that doesn't hydrate.
- **Optional-param pitfall (observed):** `{-$locale}` matches **any** first segment. `/does-not-exist` rendered as Home with `lang="does-not-exist"`. At runtime, `/xyz` was served `404.html` (status 404), but the client then rendered "Home xyz". The locale param must be validated (for example `params.parse` or `beforeLoad` throwing `notFound()` for unknown Locales), or else use explicit `fr/` and `de/` route folders.

## 4. Is the output purely static?

- Yes for serving: `dist/client` is a self-contained static folder (HTML + `/assets/*.js`). It needs no Worker and no server at request time. No `main`, no `@cloudflare/vite-plugin`, no SSR preset. The Cloudflare setup in the [hosting guide](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/hosting.md) (`main: "@tanstack/react-start/server-entry"`) is for SSR, so this site skips it. Point `assets.directory` at `./dist/client`.
- The HTML is fully rendered (content readable without JS). The client JS then **hydrates** it as a normal TanStack Router app, and later navigations happen client-side.
- **Not "SPA mode".** `spa.enabled` prerenders only a root shell (`/_shell.html`) plus a catch-all rewrite ([spa-mode.md](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/spa-mode.md)). This site wants plain `prerender`, with no shell.
- **Inline scripts are always emitted** (observed in every Page). There is a `$_TSR`/`$R` dehydration bootstrap `<script>`, a stream-boundary `<script>`, and, with `scrollRestoration: true`, a scroll-restoration inline `<script>`. The dehydration script embeds per-Page match ids and a render timestamp. Observed: `u:1795888946063` in `fr/projects`, `u:1795888946097` in `de/projects`, and different values again on the next build. **Its hash therefore changes per Page and per build, so a single site-wide CSP hash list in `_headers` can't work.** A strict CSP needs a post-build script that writes per-path `_headers` hashes, or `'unsafe-inline'` for `script-src`. That feeds the `_headers`/CSP decision.
- Build-time pitfall (observed on this Windows machine): the prerender `fetch` to the `localhost` preview server sometimes failed with `ConnectTimeoutError` on `::1`. That was 3 of about 8 builds, and the default `retryCount: 0` doesn't retry. Setting `preview: { host: '127.0.0.1' }` in `vite.config.ts` made the following builds pass. Setting `prerender.retryCount` is also worth doing. This is probably not an issue on Linux CI runners, but that is unverified.

## 5. Head management

Per-route `head()` (`meta`, `links`, `scripts`) is rendered into the static `<head>` through `<HeadContent />` in the root document ([seo.md](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/seo.md)). `head()` receives `params` and `loaderData`. Observed in `index.html`:

```html
<title>Home en</title><meta property="og:title" content="Home en"/>
<link rel="canonical" href="https://example.dev/"/>
<link rel="alternate" hrefLang="fr" href="https://example.dev/fr"/>
<link rel="alternate" hrefLang="x-default" href="https://example.dev/"/>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"X"}</script>
```

`<html lang>` is whatever the root component renders. `useParams({ strict: false }).locale` produced `lang="fr"`/`"de"` correctly. Note that the attribute comes out as `hrefLang` (React's camelCase). HTML attributes are case-insensitive, but the `verify` script should parse the HTML rather than grep for `hreflang=`.

## 6. sitemap.xml and robots.txt

- **Built-in sitemap:** set `sitemap: { enabled: true, host: 'https://…', outputPath?: 'sitemap.xml' }` ([build-sitemap.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/build-sitemap.ts), [seo.md](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/seo.md)). It lists every entry in `pages` (explicit + discovered + crawled) unless that entry has `sitemap.exclude: true`. Per-page `sitemap` supports `priority`, `changefreq`, `lastmod`, **`alternateRefs: [{ href, hreflang }]`** (emitted as `<xhtml:link rel="alternate">`, so hreflang in the sitemap is supported), `images` and `news`.
- `lastmod` defaults to the **build date** for every URL, unless it is set per page.
- **Surprise:** whenever the sitemap is built, it also writes **`pages.json`** (all page entries, the host, `lastBuilt`) into `dist/client`, which makes it publicly served. Delete it after the build, or block it.
- `loc` is `host + path`, with no trailing slash added. Observed: `https://example.dev/fr/projects`.
- **robots.txt:** there is no generator. The docs recommend a static `public/robots.txt`, or a server route (which is not usable without a server). `llms.txt` has no built-in either. Both need a static file or a post-build script.

**Observed in `wrangler dev` (wrangler 4.169.0, assets-only `wrangler.jsonc` with no `main`, `assets.directory: ./dist/client`, `not_found_handling: "404-page"`, default `html_handling`):**

| Request | Folder layout (`autoSubfolderIndex: true`) | Flat layout (`autoSubfolderIndex: false`) |
| --- | --- | --- |
| `/` | 200 | 200 |
| `/fr` | **307 → `/fr/`** | 200 (`fr.html`, next to the `fr/` folder, resolves fine) |
| `/fr/` | 200 | 307 → `/fr` |
| `/fr/projects` | **307 → `/fr/projects/`** | 200 |
| `/fr/projects/` | 200 | 307 → `/fr/projects` |
| `/fr/projects.html` | n/a | 307 → `/fr/projects` |
| `/fr/nope` | 404, body of `fr/404.html` | 404, body of `fr/404.html` |
| `/nope`, `/xyz` | 404, body of root `404.html` | 404, body of root `404.html` |
| `/pages.json` | n/a | **200 (publicly served)** |

- **Trailing slashes:** `html_handling` defaults to `auto-trailing-slash` ([CF docs](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)), and the table above confirms it. TanStack `<Link>` emits slash-less hrefs such as `/fr/projects` (observed in the HTML). So with the default folder layout, every internal link and every slash-less canonical costs a 307. **For slash-less Canonical URLs, use `autoSubfolderIndex: false`.** Or keep folders and use trailing-slash URLs everywhere, which works against what `<Link>` emits. This is a URL-scheme decision.
- Per-Locale 404 works through the nearest-`404.html` lookup (confirmed in wrangler above). The hydration and optional-param pitfalls in §3 still apply in the browser.
- Assets-only Workers (no `main`) never run a script, so requests aren't billed. All routing is static.
- `pages.json` and `dist/server` must not end up in the deployed asset directory, or should be removed (§6). Only `dist/client` should be uploaded.

## Sources

- TanStack Start docs (repo source at `10b22c2`): [static-prerendering.md](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/static-prerendering.md), [spa-mode.md](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/spa-mode.md), [seo.md](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/seo.md), [hosting.md](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/docs/start/framework/react/guide/hosting.md). Published at tanstack.com/start/latest/docs/framework/react/guide/….
- TanStack Start source (`packages/start-plugin-core/src/`): [prerender.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/prerender.ts), [post-build.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/post-build.ts), [build-sitemap.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/build-sitemap.ts), [schema.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/schema.ts), [prerender-routes-plugin.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/start-router-plugin/generator-plugins/prerender-routes-plugin.ts), [vite/prerender.ts](https://github.com/TanStack/router/blob/10b22c276ea785fcc9cc051011a4a1541ec2d0b4/packages/start-plugin-core/src/vite/prerender.ts). Cross-checked against the npm `@tanstack/start-plugin-core@1.172.0` `dist/esm`.
- Cloudflare: [Workers static assets: static site generation routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).
- npm registry: `npm view @tanstack/react-start version time --json` and the other packages listed above.
