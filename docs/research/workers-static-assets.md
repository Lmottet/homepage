# Workers static assets: one Canonical URL per Localized Page

Research for issue #4. Researched 2026-11-28. Target: an **assets-only** Worker (no `main`) serving the prerendered TanStack Start output for `lionelmottet.dev`.

## Recommendation (TL;DR)

- **`html_handling: "drop-trailing-slash"`**, set explicitly. Do not rely on the default (`auto-trailing-slash`).
- **File layout: `<locale-prefix>/<page>/index.html`**. This is what TanStack Start already emits (`autoSubfolderIndex: true` is the default). Never emit both `x.html` and `x/index.html` for the same Page.
- **Canonical URLs never end in a slash, except the root `/`**: `/`, `/projects`, `/fr`, `/fr/projects`, `/de/about`. Every other spelling (`/fr/`, `/fr/index.html`, `/fr/projects/`, `/fr/projects.html`, `/fr/projects/index.html`) gets a 307 to the canonical URL.
- Why drop rather than force: TanStack Router's `trailingSlash` option defaults to `'never'`, so the `<a href>` values the prerender writes have no trailing slash. With `drop-trailing-slash`, every internal link, the canonical tag, hreflang and the sitemap all use the URL that answers 200 with no redirect, and we change no framework defaults. With the default `auto-trailing-slash`, every `index.html` Page would canonicalise to `/fr/projects/`, so each crawled internal link would cost a 307. (`force-trailing-slash` plus router `trailingSlash: 'always'` would also be consistent. It just means changing a default for no gain.)
- **Localized 404**: emit `404.html` (root, `en`), `fr/404.html` and `de/404.html` as **flat files**, not as `fr/404/index.html`. How the build produces them is still to confirm, see section 2. Set `not_found_handling: "404-page"`. Unknown paths under `/fr/...` get `fr/404.html` with **status 404**.
- **www → apex**: this cannot go in `wrangler.jsonc` or `_redirects`. Use a dashboard Redirect Rule (steps below). Only the apex is a Worker Custom Domain.
- **`account_id`**: leave it out of `wrangler.jsonc`. CI sets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as secrets. Pin **`wrangler@4.169.0`**.

```jsonc
// wrangler.jsonc (proposed)
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "homepage",
  "compatibility_date": "2026-11-27", // must not exceed the bundled runtime's date (miniflare 5.20261127.0)
  "assets": {
    "directory": "./dist/client", // whatever the build output dir turns out to be
    "html_handling": "drop-trailing-slash",
    "not_found_handling": "404-page"
  },
  "routes": [{ "pattern": "lionelmottet.dev", "custom_domain": true }]
}
```

Target output layout:

```
index.html            -> /
projects/index.html   -> /projects
about/index.html      -> /about
contact/index.html    -> /contact
404.html              -> 404 page for / and /<anything not fr|de>/...
fr/index.html         -> /fr
fr/projects/index.html-> /fr/projects
fr/404.html           -> 404 page for /fr/...
de/...                (same shape as fr)
sitemap.xml, robots.txt, llms.txt, _headers   (non-HTML files are left alone by html_handling)
```

## Versions and method

- `wrangler` **4.169.0** is npm `latest` (`npm view wrangler`, modified 2026-11-27). Legacy tag: 3.114.17.
- The bundled `miniflare` is 5.20261127.0-beta. Its `assets.worker.js` is the asset-worker that `wrangler dev` runs.
- **Empirical test**: a throwaway assets-only project (no `main`) with `not_found_handling: "404-page"`, run four times with `npx wrangler@4.169.0 dev` (one run per `html_handling` mode) and probed with `curl`. The fixture had `index.html`, `404.html`, `fr/index.html`, `fr/404.html`, `fr/projects/index.html` (folder style), `fr/contact.html` (flat-file style), a conflicting `x/both.html` + `x/both/index.html` pair, and a `_headers` file. Nothing from it is committed.
- Caveat: this was tested locally, not on a deployed Worker. Local dev runs the asset-worker code that ships with workers-sdk, and the docs match what we observed (except one doc row, see below). Still, the post-deploy check in CI should probe the same URLs on the preview URL.

## 1. `html_handling` modes (observed, wrangler 4.169.0)

All redirects are **307** with a **relative** `Location` header. Query strings are kept (`/fr/contact/?x=1` → `/fr/contact?x=1`).

Folder style, `fr/projects/index.html`:

| Request | auto-trailing-slash (default) | force-trailing-slash | drop-trailing-slash | none |
|---|---|---|---|---|
| `/fr/projects` | 307 → `/fr/projects/` | 307 → `/fr/projects/` | **200** | 404 |
| `/fr/projects/` | **200** | **200** | 307 → `/fr/projects` | 404 |
| `/fr/projects/index.html` | 307 → `/fr/projects/` | 307 → `/fr/projects/` | 307 → `/fr/projects` | **200** |
| `/fr/projects.html` | 307 → `/fr/projects/` | 307 → `/fr/projects/` | 307 → `/fr/projects` | 404 |

Flat-file style, `fr/contact.html` (stands in for `fr/projects.html`):

| Request | auto-trailing-slash | force-trailing-slash | drop-trailing-slash | none |
|---|---|---|---|---|
| `/fr/contact` | **200** | 307 → `/fr/contact/` | **200** | 404 |
| `/fr/contact/` | 307 → `/fr/contact` | **200** | 307 → `/fr/contact` | 404 |
| `/fr/contact.html` | 307 → `/fr/contact` | 307 → `/fr/contact/` | 307 → `/fr/contact` | **200** |

Root and Locale roots (`index.html`, `fr/index.html`):

| Request | auto | force | drop | none |
|---|---|---|---|---|
| `/` | 200 | 200 | 200 | **404** (root 404.html) |
| `/index.html` | 307 → `/` | 307 → `/` | 307 → `/` | 200 |
| `/fr` | 307 → `/fr/` | 307 → `/fr/` | **200** | 404 |
| `/fr/` | **200** | **200** | 307 → `/fr` | 404 |
| `/fr/index.html` | 307 → `/fr/` | 307 → `/fr/` | 307 → `/fr` | 200 |

Takeaways:
- `auto`, `force` and `drop` each give exactly one 200 URL per file, as long as no Page exists as both `x.html` and `x/index.html`. `none` serves only the literal `.html` paths and even 404s on `/`. Not usable here.
- `auto` makes the canonical form depend on file layout (a folder gets a slash, a flat file does not). `force` and `drop` are layout-independent, which is safer if a later build change switches `autoSubfolderIndex`.
- **Conflict trap**: with both `x/both.html` and `x/both/index.html` present, `auto` served **both** `/x/both` and `/x/both/` with 200 (two URLs for one Page). `force` served `/x/both.html` with 200, and `drop` served `/x/both/index.html` with 200. The verify script should fail the build if a Page exists in both shapes.
- `404.html` is itself reachable with a **200** (`/404`, `/fr/404` under drop). Give 404 pages `<meta name="robots" content="noindex">` and keep them out of `sitemap.xml`.
- Non-HTML assets (`/robots.txt`, `/sitemap.xml`, `/llms.txt`) are served as-is in every mode. `/sitemap.xml/` is 404.
- Docs discrepancy (minor, `auto-trailing-slash` only): the raw docs table (`index.md`, lines 67-70) says `/folder.html`, `/folder/index` and `/folder/index.html` → 307 to `/folder`, which would mean a second hop to `/folder/`. We observed one hop straight to the slash form (`/fr/projects.html` and `/fr/projects/index.html` → 307 → `/fr/projects/`). The force and drop tables match what we observed exactly.
- Every html_handling redirect is a **307** (temporary), and no setting changes that. This is harmless for SEO as long as every internal link, canonical tag, hreflang and sitemap entry points at the 200 URL. Redirects are only a safety net for hand-typed or external URLs.

Docs: [HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) (updated 2026-04-23). It confirms the four modes, that `auto-trailing-slash` is the default, and that every redirect is 307.

## 2. `not_found_handling: "404-page"`

- **Nearest ancestor, by URL path.** In the asset-worker source (`miniflare/dist/src/workers/assets/assets.worker.js`), the not-found branch strips the last path segment from the request pathname in a loop and returns the first `${dir}/404.html` that exists:
  ```js
  let cwd = pathname;
  for (; cwd; ) {
    cwd = cwd.slice(0, cwd.lastIndexOf("/"));
    let eTag = await exists(`${cwd}/404.html`, request);
    if (eTag) return { asset: { eTag, status: NotFoundResponse.status }, ... };
  }
  ```
- Observed: `/fr/nope` and `/fr/deep/nope` → `fr/404.html` with status **404**. `/nope` and `/de/nope` (no `de/404.html` in the fixture) → root `404.html` with status 404. In general, a missing path one segment deep (like `/frx`, or `/de` if `de/index.html` were missing) falls back to the root `404.html`, because its parent directory is `/`.
- So a **per-Locale 404 works**. The file must be named `<locale>/404.html` exactly. `fr/404/index.html` is **not** found by the lookup. TanStack Start's default `autoSubfolderIndex` would emit a `/fr/404` route as `fr/404/index.html`. **To confirm in the build ticket** which mechanism produces the flat files: a per-page `prerender.outputPath: '/fr/404.html'` (only a docs example shows `outputPath`, and it is unverified for not-found routes), or a post-build rename. Also check whether prerendering a route that responds with a 404 status trips `failOnError: true` (the default). The verify script should assert that `404.html`, `fr/404.html` and `de/404.html` exist.
- If no `404.html` exists at any level, the Worker returns a generic 404 with a null body. Docs: [Static site generation](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).

## 3. `_headers` (works for assets-only Workers)

Observed: a `_headers` file in the assets directory is applied with no `main`.

- **Syntax**: a URL pattern on its own line, then indented `Name: value` lines. `#` starts a comment. `! Name` removes a header set by an earlier rule. When several rules set the same header, the values are joined with commas.
- **Limits**: **100 rules**, **2,000 characters per line**. Both are confirmed in wrangler's parser (`parseHeaders$1(input, { maxRules = 100, maxLineLength = MAX_LINE_LENGTH })`, with `MAX_LINE_LENGTH = 2e3`).
- **Matching**: one `*` splat per rule (greedy, usable as `:splat`) and `:name` placeholders, which do not cross a `/`. Absolute URLs must be `https` with no port. Paths are public URL paths.
- **Observed matching subtleties:**
  - `/fr/*` does **not** match `/fr`. Under drop, the canonical French home `/fr` only got the `/*` headers. Write path rules as a pair (`/fr` and `/fr/*`), or put security headers on `/*`.
  - Rules match on the **request** path, and headers are also added to **307 redirects and 404 responses**. For example, the `/fr/projects/` rule's header appeared on its 307 in drop mode, and `/*` headers appeared on every 404.
- `_redirects` is applied before `_headers`. Docs: [Headers](https://developers.cloudflare.com/workers/static-assets/headers/) (updated 2026-11-12).

## 4. Custom domains and www → apex

- Config syntax ([Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), updated 2026-11-12):
  `"routes": [{ "pattern": "lionelmottet.dev", "custom_domain": true }]`. Cloudflare creates the DNS record itself. The zone must be active on Cloudflare, and the hostname must not already have a CNAME.
- A Custom Domain matches exactly one hostname. Adding `www.lionelmottet.dev` as a second Custom Domain would serve **duplicate content** on two hosts, so don't. The docs' stated approach is a redirect rule.
- **Cannot live in config**: wrangler has no redirect setting, and `_redirects` does **not** support domain-level redirects (marked ❌ in [Redirects](https://developers.cloudflare.com/workers/static-assets/redirects/), updated 2026-08-25. Its limits are 2,000 static + 100 dynamic rules and 1,000 characters per line).
- **Dashboard steps** ([Create a redirect rule](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-dashboard/) and the [www-to-root example](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/), both updated 2026-11-27):
  1. DNS → add a **proxied** placeholder record for `www`: `AAAA www 100::` (or `A www 192.0.2.0`). Redirect rules only run on proxied traffic.
  2. Rules → Overview → **Create rule** → **Redirect Rule**.
  3. Name it, for example "www to apex". Match with a wildcard pattern. Request URL: `https://www.*`.
  4. Target URL: `https://${1}`. Status: **301**. **Preserve query string**: on.
  5. Optional, to catch plain-HTTP www in one hop: request URL `http*://www.*`, target `https://${2}`.
  6. **Deploy**.
  This step is manual and belongs in the README's Cloudflare setup checklist.

## 5. `account_id` via env in CI

- Yes. Leave `account_id` out of `wrangler.jsonc`. In wrangler 4.169.0 (`wrangler-dist/cli.js`, `getActiveAccountId`), the default resolution order is:
  `getCloudflareAccountIdFromEnv() ?? getConfiguredAccountId(config) ?? resolveAccountSelection()`.
  So `CLOUDFLARE_ACCOUNT_ID` is read first, and it even overrides a configured value. In a non-interactive run with neither set, wrangler stops with "it is mandatory to specify an account ID, either by assigning its value to CLOUDFLARE_ACCOUNT_ID, or in your … file". (The older spelling `CF_ACCOUNT_ID` is deprecated.)
- CI also needs `CLOUDFLARE_API_TOKEN` (docs: [System environment variables](https://developers.cloudflare.com/workers/wrangler/system-environment-variables/), updated 2026-11-12).
- Pin `"wrangler": "4.169.0"` exactly in `devDependencies`.

## Implications for other tickets

- **verify script**: assert there are no `x.html` + `x/index.html` duplicates, that the three flat `404.html` files exist, and that canonical, hreflang and sitemap URLs have no trailing slash (except `/`). The `wrangler dev` check should probe one Page in every spelling (expect one 200, all others 307 → canonical) and `/fr/nope` (expect 404 with French content).
- **`_headers` / CSP ticket**: remember the `/fr` vs `/fr/*` split. Headers also land on redirects and 404s.
- **README checklist**: the www Redirect Rule and the placeholder DNS record are manual dashboard steps.
