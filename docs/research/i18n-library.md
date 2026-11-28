# Which inlang i18n library fits TanStack Start static prerendering?

Research for [#2](https://github.com/Lmottet/homepage/issues/2) (map: [#1](https://github.com/Lmottet/homepage/issues/1)). Checked 2026-11-28 against the npm registry, the Paraglide JS repo/docs and the TanStack Router repo/docs. No claim below comes from memory.

## Recommendation

Use **Paraglide JS `@inlang/paraglide-js@3.2.2`** (exact), with:

- **Default routing**: no `urlPatterns`. It already gives "base Locale unprefixed, others prefixed", which is the scheme we want: `/`, `/projects`, `/fr`, `/fr/projects`, `/de/...`.
- **`strategy: ["url", "baseLocale"]` only.** Drop the `cookie` and `preferredLanguage` entries that both official examples ship with. Those are what trigger browser-language redirects.
- **TanStack Router `rewrite`** (`deLocalizeUrl` / `localizeUrl`). File routes stay canonical (`/projects`), so typed `<Link to>` keeps working. Do not use a `{-$locale}` route segment.
- **`paraglideMiddleware` in `src/server.ts`.** It runs only at build time, because TanStack Start prerenders by sending requests to its own server build.
- **`inlang check` as a build gate** for UI Strings, plus `Record<Locale, …>` types for typed Content.

The owner asked for "inlang", and Paraglide is the i18n library of the inlang ecosystem. It is also the only library with a TanStack-maintained example and a dedicated section in the TanStack Router i18n guide. No alternative comes close for this setup (see [Alternatives](#alternatives-considered)).

## Pinned versions

From `npm view <pkg> version time --json`, 2026-11-28:

| Package | Version | Published |
| --- | --- | --- |
| `@inlang/paraglide-js` | **3.2.2** | 2026-11-10 |
| `@inlang/cli` (for `inlang check`) | **3.7.1** | 2026-11-24 |
| `@inlang/plugin-message-format` (JSON message files) | **4.6.2** | 2026-11-24 |
| `@inlang/plugin-m-function-matcher` (needed for the unused-message check, ≥ 2.3.0) | **2.4.4** | 2026-11-23 |
| `@tanstack/react-start` | 1.169.7 | 2026-11-19 |
| `@tanstack/react-router` | 1.170.46 | 2026-10-22 |

`@inlang/paraglide-js-adapter-vite` (1.2.40) is **deprecated** on npm. The Vite plugin now ships inside `@inlang/paraglide-js` as `paraglideVitePlugin`.

Also pin the plugin URLs in `project.inlang/settings.json` to exact versions. Both examples load them from jsdelivr with ranges (`@4`, `@2`, `@4.5.0`):

```json
"modules": [
  "https://cdn.jsdelivr.net/npm/@inlang/plugin-message-format@4.6.2/dist/index.js",
  "https://cdn.jsdelivr.net/npm/@inlang/plugin-m-function-matcher@2.4.4/dist/index.js"
]
```

## Answers to the ticket's questions

### 1. Official TanStack Start integration, and how the Locale is resolved at prerender time

- **Official examples exist on both sides:**
  - TanStack's [`examples/react/start-i18n-paraglide`](https://github.com/TanStack/router/tree/main/examples/react/start-i18n-paraglide), with an e2e copy at `e2e/react-start/i18n-paraglide`.
  - Paraglide's [`examples/tanstack-start`](https://github.com/generaltranslation/paraglide-js/tree/main/examples/tanstack-start), which is also its docs page ([README](https://github.com/generaltranslation/paraglide-js/blob/main/examples/tanstack-start/README.md)).
  - The TanStack Router [i18n guide](https://github.com/TanStack/router/blob/main/docs/router/guide/internationalization-i18n.md) recommends Paraglide by name.
- **Prerender runs the server entry.** Start's prerender ([`packages/start-plugin-core/src/vite/prerender.ts`](https://github.com/TanStack/router/blob/main/packages/start-plugin-core/src/vite/prerender.ts)) starts a `vite preview` server on the built server environment, then `fetch`es each page from it. The [Server Entry Point guide](https://github.com/TanStack/router/blob/main/docs/start/framework/react/guide/server-entry-point.md) says "Whether we are statically generating our app or serving it dynamically, the `server.ts` file is the entry point", and Start auto-detects `src/server.ts`.
- **Locale resolution at prerender time:**
  - Each prerender request passes through `paraglideMiddleware`.
  - The middleware reads the Locale from the request URL (`url` strategy) and scopes it with AsyncLocalStorage. That keeps concurrent prerender jobs safe (Start's default `concurrency` is 14).
  - `getLocale()` then returns the right Locale in the shell, loaders and components.
  - Nothing of this runs at runtime. Only the emitted HTML and client assets get deployed.
  - In the browser, the hydrated client resolves the same Locale from `window.location` through the same `url` strategy.
- **Do not follow Paraglide's generic [SSG page](https://github.com/generaltranslation/paraglide-js/blob/main/docs/static-site-generation.md) for this.** That page says "SSG doesn't use `paraglideMiddleware()`" and that "SSG typically requires all locales to have URL prefixes". Both statements are about frameworks that render without a request (Next/SvelteKit/Astro). TanStack Start renders through real requests, so the SSR middleware path applies and an unprefixed default works.
- **Recommended `src/server.ts`:** use the current Start API (`createServerEntry`) from the Start docs, wrapped in Paraglide's middleware as in TanStack's example. Paraglide's own example still uses the older `createStartHandler` form, pinned to Start 1.168.61.

  ```ts
  import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
  import { paraglideMiddleware } from './paraglide/server.js'

  export default createServerEntry({
    fetch(request, opts) {
      // Pass the ORIGINAL request: TanStack Router's rewrite owns de-localization.
      return paraglideMiddleware(request, () => handler.fetch(request, opts))
    },
  })
  ```

  The [middleware docs](https://github.com/generaltranslation/paraglide-js/blob/main/docs/middleware.md) explain the original-request rule: passing the callback's request causes redirect loops with Router rewrites.

### 2. URL strategy for "default unprefixed, others prefixed", and how it fits file routes

- **No `urlPatterns` needed.** The [i18n routing docs](https://github.com/generaltranslation/paraglide-js/blob/main/docs/i18n-routing.md) say: "By default, Paraglide uses locale prefixes like `/de/about` for non-base locales while keeping the base locale unprefixed (`/about`). No `urlPatterns` configuration needed." `generateStaticLocalizedUrls` has a dedicated fast path for this default ("Base locale doesn't get a prefix", [source](https://github.com/generaltranslation/paraglide-js/blob/main/src/compiler/runtime/generate-static-localized-urls.js)).
  - Bonus: with no custom `urlPatterns`, the runtime **does not include the URLPattern polyfill**.
  - Downside: translated pathnames (`/de/ueber`) would need `urlPatterns` and bring the polyfill back. Nothing in the map asks for them.
- **No redirects.** With `strategy: ["url", "baseLocale"]` the URL always decides the Locale. The [middleware](https://github.com/generaltranslation/paraglide-js/blob/main/docs/middleware.md#redirect-behavior) only redirects when a strategy listed before `url` (cookie, preferredLanguage) disagrees with the URL, so it never redirects here. That matches "no browser-language redirect".
  - Both official examples use `['url', 'cookie', 'preferredLanguage', 'baseLocale']` and prefix `en` as well (`/en/...`). **Do not copy their `vite.config.ts` as-is.**
- **Use `rewrite`, not `{-$locale}`.** Configure the Router's `rewrite`, as both examples do and as the [URL Rewrites guide](https://github.com/TanStack/router/blob/main/docs/router/guide/url-rewrites.md) describes:

  ```ts
  createRouter({
    routeTree,
    rewrite: {
      input: ({ url }) => deLocalizeUrl(url),  // /fr/projects -> /projects
      output: ({ url }) => localizeUrl(url),   // /projects -> /fr/projects when the Locale is fr
    },
  })
  ```

  - File routes stay `src/routes/index.tsx`, `projects.tsx` and so on, with no Locale segment.
  - `<Link to="/projects">` stays fully typed and renders `/fr/projects` on French pages.
  - `location.href` is the internal (de-localized) URL, and `location.publicHref` is the browser URL.
  - The Router's `{-$locale}` optional-segment pattern (same guide) is the no-library route. It would duplicate Locale handling that Paraglide already does, and it puts a param into every `Link`.
- **Paraglide's `vite.config.ts` options:**

  ```ts
  paraglideVitePlugin({
    project: './project.inlang',
    outdir: './src/paraglide',
    strategy: ['url', 'baseLocale'],
    emitTsDeclarations: true,           // plugin default is false (CLI default is true)
    outputStructure: 'message-modules', // pin it: plugin and CLI defaults differ (see Build/CI below)
    // trailingSlash: 'never' | 'always' -> decided by the hosting ticket, see below
  })
  ```

  These options can live in a shared `paraglide.config.ts`, which "is used by the CLI and all bundler plugins" ([compiling-messages](https://github.com/generaltranslation/paraglide-js/blob/main/docs/compiling-messages.md)). That keeps the CI compile step and the Vite build identical.

### 3. Making a missing translation fail the build

**UI Strings (message files).**

- Paraglide **does not** fail compilation on a missing translation. The compiler falls back through a per-message `fallbackMap` (missing Locale → another Locale → the bundle id, per [`compile-bundle.ts`](https://github.com/generaltranslation/paraglide-js/blob/main/src/compiler/compile-bundle.ts) and the CHANGELOG).
- The gate is **`inlang check`** ([docs](https://github.com/generaltranslation/paraglide-js/blob/main/docs/checking-translations.md)), which needs `@inlang/cli` ≥ 3.4.0. I verified `npx @inlang/cli@3.7.1 check --help` locally:
  - It "Exits with 1 if there are findings or project errors".
  - Flags include `--locales`, `--missing-translations`, `--empty-translations`, `--missing-variables` and `--unused-messages`.
  - `inlang lint` / `validate` are deprecated. `lint` is now a no-op that exits 0, so do not use it.
- Suggested gate, run before or inside `build`:

  ```sh
  inlang check --project ./project.inlang --missing-translations --empty-translations --missing-variables --missing-variants
  ```

  - With no flags, every check runs, including `--unused-messages`.
  - Findings that aren't tied to a Locale (unused messages, project errors) fail **even with `--locales`**. Leave out `--unused-messages` if a dead key should not break the build, or keep it on purpose.
  - The unused-message check needs the m-function matcher ≥ 2.3.0, and only works with static `m.key()` access (no `m[key]()`).
- Typed message functions: a **non-existent** key or a wrong parameter is a `tsc` error, because `m.*` signatures come from the source Locale.

**Typed Content (`src/content/*`).**

- Type every localized value as `Record<Locale, string>`, using the `Locale` type exported by `./paraglide/runtime` (the official example imports it like this). A missing `fr`/`de` key then fails `tsc --noEmit`, and the Locale list has one source of truth (`project.inlang/settings.json`).
- Limits: the type does **not** catch `""` or a leftover Placeholder string. If that matters, the post-build `verify` script (or a small Content check) has to catch it. The exact Content types are still open in the map's "Content file shapes".

### 4. `<html lang>` per Localized Page, and the language switcher

- **`<html lang>`**: in `__root.tsx`'s `shellComponent`, as in both examples:

  ```tsx
  <html lang={getLocale()} dir={getTextDirection()}>
  ```

  During prerender, `getLocale()` returns the request's Locale from the middleware, so each Localized Page's HTML has the right `lang` statically.
- **Language switcher (same Page, other Locale)**:
  - Take the router's internal (canonical) pathname and render a plain `<a href={localizeHref(pathname, { locale })} hrefLang={locale}>` for each Locale.
  - `localizeHref` ([source](https://github.com/generaltranslation/paraglide-js/blob/main/src/compiler/runtime/localize-href.js)) maps `/projects` to `/fr/projects`, and with `{ locale: 'en' }` back to `/projects`.
  - A plain link does a full document load of the prerendered Localized Page. That is the behaviour Paraglide recommends: the `setLocale()` docs say the default is full-page navigation, so the URL, document and runtime Locale stay in sync.
  - The links can also be crawled. Start's prerender `crawlLinks` (default `true`) then discovers every Localized Page.
  - The examples' `<button onClick={() => setLocale(l)}>` also works (it navigates to the localized URL), but it is not crawlable and not a real link.
- **Absolute URLs (canonical, hreflang, OG, sitemap) must be built from `SITE_URL`.** At prerender time the request origin is the local preview server. `getUrlOrigin()` or absolute `localizeUrl()` would leak `http://localhost:…` into the HTML. Follow the hreflang pattern from the [SSG docs](https://github.com/generaltranslation/paraglide-js/blob/main/docs/static-site-generation.md#seo-hreflang-tags): `localizeHref(new URL(path, SITE_URL).href, { locale })`, with `x-default` pointing to the Default Locale. The same function builds `sitemap.xml` entries (`generateStaticLocalizedUrls`).

### 5. Bundle impact, maturity, versions

- **Bundle size: not measured here.**
  - Messages compile to plain ESM functions, and the bundler tree-shakes the ones that aren't used.
  - The default output **carries all three Locales for each message it keeps** ([comparison](https://github.com/generaltranslation/paraglide-js/blob/main/docs/comparison.md)). For a small portfolio's UI Strings that is a few KB at most, but measure it on the real build.
  - Per-locale builds (`experimentalPerLocaleBuild`) need a deployment that picks the output per Locale. That doesn't fit a single static folder, so don't use them.
  - The default routing adds no URLPattern polyfill.
  - Ways to measure: the [benchmark](https://paraglidejs.com/benchmark) and the tree-shaking probe in [build-workflow](https://github.com/generaltranslation/paraglide-js/blob/main/docs/build-workflow.md).
- **Maturity:**
  - Paraglide v2.0.0 was published 2025-03-17. **v3.0.0 came out on 2026-11-03, about 25 days ago**, followed by 3.1.0, 3.2.0, 3.2.1 and 3.2.2.
  - Production users listed in the README: Starbucks, Bose, Disney JP, Brave and others.
  - It is SvelteKit's official i18n integration, and TanStack's e2e suite tests it.
- **v3 breaking changes that matter here** ([CHANGELOG](https://github.com/generaltranslation/paraglide-js/blob/main/CHANGELOG.md)):
  - `additionalFiles` is removed.
  - `experimentalMiddlewareLocaleSplitting` is removed.
  - The Vite plugin's default `outputStructure` is now `"virtual-modules"`. It needs the Vite plugin and keeps only runtime/message entry points on disk.
- **Windows fix: 3.2.2 is the floor.** 3.2.1 fixed a Windows path-normalization bug that created duplicate runtime instances, which "caused SSR and prerendered messages to use the base locale instead of the request locale". The owner develops on Windows.
- **Caveat: TanStack's coverage is on v2, not v3.** TanStack's example and e2e still declare `"@inlang/paraglide-js": "^2.4.0"`, which resolves to 2.x (latest 2.29.3), not 3.x. The only v3 + Start evidence is Paraglide's own example, which runs on Start 1.168.61 (we pin 1.169.7). I found no open Paraglide issue about TanStack Start prerendering. The first build slice should confirm the `lang`/hreflang output, which the planned `verify` script does anyway.
  - Fallback if v3 misbehaves: `@inlang/paraglide-js@2.29.3`. It has the same API surface used here, minus the v3 output-structure defaults.

## Build/CI implications (for the CI ticket)

- **Generated output is git-ignored by default** (`src/paraglide`), so a fresh checkout has no `./paraglide/*` imports. The map runs lint and `tsc --noEmit` **before** `build`, so CI needs an explicit compile first ([build-workflow](https://github.com/generaltranslation/paraglide-js/blob/main/docs/build-workflow.md#compilation-and-type-checking-in-ci)):

  ```sh
  pnpm exec paraglide-js compile --project ./project.inlang --outdir ./src/paraglide --emit-ts-declarations
  ```

  - Use the same options as the Vite plugin, ideally from a shared `paraglide.config.ts`.
  - Pin `outputStructure: "message-modules"` (the CLI default) everywhere. The Vite plugin's v3 default is `virtual-modules`, which only works through Vite.
  - The same compile is needed for `vite.config.ts` if it imports the runtime. The examples import it to build the prerender `pages` list, which is why their README says "you will need to compile paraglide before the build with the CLI".
- **Prerender page list.** Start's `autoStaticPathsDiscovery` only finds the canonical file routes, which are the Default Locale Pages. Its default `crawlLinks: true` would find `/fr/...` and `/de/...` through the switcher links. For a deterministic list, build `pages` as Locales × canonical paths. Derive the Locales from `project.inlang/settings.json` (base unprefixed, others `/${locale}${path}`) so `vite.config.ts` doesn't import generated code.
  - The TanStack docs snippet `['/', '/about'].map(p => localizeHref(p))` only yields **one** Locale, because it localizes with the current Locale. Do not copy it.
- **Run `inlang check` in CI** (see §3).

## Coupled decision for the hosting ticket: trailing slashes

These four settings must agree on one canonical form:

- Paraglide `trailingSlash` (`"never"` | `"always"` | unset)
- TanStack Router `trailingSlash`
- Start prerender `autoSubfolderIndex` (default `true` → `fr/projects/index.html`)
- Cloudflare `html_handling`

With default routing and no `trailingSlash`, Paraglide keeps whatever slash the input has. The root of a prefixed Locale can come out as `/fr/` rather than `/fr`. The i18n routing docs warn about redirects and unnecessary navigation when Paraglide and the framework disagree ([trailing slashes](https://github.com/generaltranslation/paraglide-js/blob/main/docs/i18n-routing.md#trailing-slashes)). **I did not choose a form here.** The hosting ticket should pick it, then set Paraglide's `trailingSlash` to match.

Related: a localized 404 is a hosting and build question (Cloudflare `404-page` lookup and per-Locale `404.html`). Paraglide adds no constraint beyond `getLocale()` being correct for any prerendered `/fr/...` path.

## Alternatives considered

| Option | Verdict |
| --- | --- |
| **Paraglide JS 3.2.2** (inlang) | **Chosen.** TanStack-endorsed example, default routing matches our URL scheme, typed messages, `inlang check` gate. |
| Paraglide JS 2.29.3 | Fallback only. It is the version TanStack's e2e actually resolves, but v3 is current and carries the Windows prerender fix (3.2.1). |
| i18next / react-i18next 18.0.3 (optionally with inlang via `@inlang/plugin-i18next` 6.5.5) | Runtime dictionary lookup. You do the routing, SSR request isolation and typing yourself, and get no Router `rewrite` helpers. More runtime code for no gain on a static site. The [comparison](https://github.com/generaltranslation/paraglide-js/blob/main/docs/comparison.md) covers the trade-offs. |
| use-intl 4.15.1 / Intlayer | The TanStack i18n guide only links them under "Additional i18n Integration Patterns" (a blog post and a vendor doc), with no TanStack-maintained example. Neither is inlang. |
| TanStack Router `{-$locale}` with no library | Possible, but you would hand-roll message typing, the missing-translation gate and URL helpers. It also puts a Locale param into every `Link`. |

## Ecosystem note

The inlang/Paraglide GitHub org moved from `opral` to **`generaltranslation`**: `opral/paraglide-js` and `opral/inlang` redirect to [`generaltranslation/paraglide-js`](https://github.com/generaltranslation/paraglide-js) and `generaltranslation/inlang`. npm lists one maintainer (General Translation). The docs now point to General Translation, a commercial service, for machine translation through `inlang machine translate`. That is optional and not needed here, since the owner writes the translations. The package names (`@inlang/*`) and the MIT license are unchanged, and the repo is active (last push 2026-11-26).
