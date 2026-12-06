# Site build and check: how to extend the skeleton

Notes for agents working on the Site (spec #28). The README (#40) is the owner-facing version.

## Commands

pnpm is pinned through `packageManager`. If `pnpm` is not on PATH, use `npx pnpm@12.23.0`.

- `pnpm install`: also sets up the husky pre-commit hook (lint-staged runs Prettier on staged files).
- `pnpm run check`: the full sequence, in CI order: `paraglide` → `format:check` → `lint` → `typecheck` → `i18n:check` →
  `build` → `site-check:dev`. Run it before reporting done. `scripts/check.ts` runs each step from its package script, so a
  new step is a new script plus one entry in `CHECK_STEPS` (and one CI step).
- `pnpm run site-check <baseUrl>`: the Site check against any origin (a preview URL, production). `SITE_CHECK_TARGET`
  (`local` by default, `preview`, `production`; CI sets it) names where that origin runs. A test may declare a
  `knownGap` on one Target (`test(label, run, { knownGap })`): it is reported as `skip` with its reason there and runs
  everywhere else. Gaps are platform bugs only, kept in `site-check/expected.ts` with their upstream link; today one:
  `PREVIEW_NOT_FOUND_GAP` (Preview URLs ignore `404-page`, workers-sdk#16047).
- `pnpm run site-check:dev`: serves `dist/client` with `wrangler dev` on a free port, runs the Site check, then kills the
  process tree (taskkill on Windows, process group on Linux).

## Where things go

- **Site check concern** = one file in `site-check/checks/`, default-exporting `defineCheck(name, ({ site, siteUrl, localizedPages, test }) => …)`.
  It is picked up automatically. `site.get()` never follows redirects and caches per URL. Compare absolute URLs in HTML
  against `siteUrl` (the Site URL), never against `site.baseUrl` (the origin under test). Shared helpers live next to
  `run.ts`, never in `checks/` (every file there must be a concern): `site-check/assertions.ts` (`exactlyOne`,
  `shownText`, `isMarked`, `assertShows`, `byText`) and `site-check/expected.ts` (hand-written expectations: `SITE`,
  the production origin, and `servedTextResponses`). Never import `expected.ts` values from `src/`.
- **Page registry**: `src/site/pages.ts`, one entry per Page. Prerender pages, and the Site check's `localizedPages`, are
  derived from it. Add fields to `PageDefinition` as needed.
  A Page also needs: a route file in `src/routes/` whose route id equals its registry `path`, a `pageMeta` entry in `src/content/pages.ts` (indexable Pages), and (if `inNav`) a label in `src/components/page-labels.ts`
  (`tsc` fails until it exists; `navPages` in `pages.ts` is the typed nav subset). `inNav` is required: the Not Found
  Page (#33) sets it to `false`, and the `canonical` check skips non-indexable Pages.
- **Layout** (`src/components/`): `SiteLayout` (sidebar from `md` up, `<details>` top-bar menu below, no JS needed) wraps
  every route through the root route's `component`, so a root `notFoundComponent` renders inside it with nav and
  switcher. `MainNav` and `LanguageSwitcher` are rendered twice (sidebar + menu); the Site check selects them by
  `nav[data-nav] a[data-page-id]` and `[data-language-switcher] a[hreflang]` and checks every instance.
  `SiteLayout`'s `menuExtra` prop carries the socials, at the sidebar foot and in the mobile menu.
  `LanguageSwitcher` localizes the Router's de-localized pathname with `localizePath`, so it works on any path.
- **Not Found Page** (#33): registry entry `notFound` (`/404`, not indexable, not in nav), but **no route file**. It is the
  root `notFoundComponent` (`src/components/NotFound.tsx`), both at build time and in the browser, where Workers serve
  `404.html` / `fr/404.html` (status 404) at the unknown URL and it hydrates there. `src/server.ts` turns the 404 into a
  200 for `/404` and `/fr/404` only, so the prerenderer accepts it; `vite.config.ts` emits non-indexable Pages flat
  (`outputPath: '/fr/404.html'`; the nearest-404 lookup never finds `fr/404/index.html`) and excludes them from the sitemap.
  Anything that differs between the prerender and the hydration render is a React #418: key off `isNotFoundPage(matches)`,
  never the URL, until hydrated. Its
  head tags (title = UI String `not_found_title`, `noindex`, no canonical/hreflang/OG) therefore come from the **root**
  `head`. Never add a `/404` route (its Match wrapper alone breaks hydration). On it the switcher renders
  `/404` and `/fr/404` (prerender and hydration), then a `useSyncExternalStore` hydrated flag swaps them to the twin of
  the visited URL (`/fr/nope` → `/nope`, `/fr/nope`). Requested directly, `/404` and `/fr/404` answer **200** (an
  assets-only Worker serves the file as is) with `noindex` in both the robots meta and `X-Robots-Tag` (`_headers`); the
  `not-found` check pins this. The Site check is HTTP-only: check hydration by hand (open `/fr/nope` in a browser, read
  the console, and confirm the switcher hrefs changed).
- **Content** (`src/content/`): see "Content foundation" below. The owner's name is `profile.name`.
- **Site URL**: `src/site/config.ts` (`SITE_URL`). Build absolute URLs with `src/site/urls.ts` (`absoluteUrl`,
  `canonicalUrl`, `alternates`), which loads under plain Node (no Content, no Paraglide).
- **Head tags** (#37): `src/site/head.ts` (`pageHead`), called from the **root** `head` for the leaf match's route id, so
  route files carry no head code. Title and description from `pageMeta`, OG + `twitter:card` (`og:locale` from
  `ogLocales` in `locales.ts`, e.g. `fr_FR`, plus `og:locale:alternate` for the other Locales), canonical, hreflang
  `en`/`fr`/`x-default`. The default OG image is `public/og.png` (`OG_IMAGE` in `config.ts`): unhashed, never under
  `/assets/`; the owner replaces the file in place. Site icons (`ICON_LINKS` in `config.ts`, files in `public/`) are
  linked from the **root** `head` for every Page, Not Found included; the `icons` check pins paths and content types.
- **Crawl files** (#37): `sitemap.xml` is Start's built-in sitemap (`sitemap.host` + per-page `alternateRefs` in
  `vite.config.ts`); `robots.txt` is the post-build step `robots.ts`. Checks: `head`, `crawl-files`, `hygiene`
  (no `localhost`/`127.0.0.1`) and `no-email`, which both read `servedTextResponses` in `site-check/expected.ts`: append new served text files there.
- **AI discovery** (#38): `src/site/discovery.ts` builds JSON-LD (`jsonLd`, added to `pageHead`'s `meta` as
  `script:ld+json`, so Not Found gets none) and `llms.txt` (`llmsTxt`, post-build step `llms.ts`, `/llms.txt` and
  `/fr/llms.txt`) from Content, leaving out every Placeholder field or entry. Both take the Content as a parameter: the
  `ai-discovery-sample` check feeds them a neutral sample and asserts the exact output; `ai-discovery` checks the served
  files. Pages without a real title use their nav label (UI String `nav_<id>` of each `navPages` entry). Section headings
  come from `LLMS_HEADINGS` (`Record<Locale, …>` in `discovery.ts`, never English on `/fr/llms.txt`). Person never gets
  employment, education or contact fields.
- **Locales**: `project.inlang/settings.json`. `src/site/locales.ts` reads it and must never import `src/paraglide/*`,
  because `vite.config.ts` and the Site check load it before any compile. It declares the `Locale` union (`'en' | 'fr'`):
  adding a Locale means editing `LOCALES` there too (it throws at load if the settings differ, and
  `locales.type-test.ts` fails `tsc` if it drifts from Paraglide's `Locale`), plus `ogLocales` and `LLMS_HEADINGS`.
- **UI Strings**: `messages/en.json` and `messages/fr.json`. A key missing from `fr` fails `i18n:check`. Code that runs
  under plain Node (Site check, post-build steps) reads them through `src/site/ui-strings.ts` (`uiStrings`, `uiString`),
  never with its own JSON import or file read.
- **Paraglide options**: `project.inlang/paraglide.config.ts`, read by both the CLI and the Vite plugin.
- **Post-build step** (robots.txt, llms.txt, …) = one file in `scripts/post-build/steps/`, default-exporting
  `(clientDirectory) => void | Promise<void>`. Steps run in file-name order after `vite build`.
- **Headers** (#39): `public/_headers` (copied into `dist/client`), security headers on `/*`, `immutable` on
  `/assets/*` only, and `X-Robots-Tag: noindex` on `/build-info.json`, `/404` and `/fr/404`. Rules stack and a repeated
  header is comma-joined, so never set one header in two rules that match the same path. The
  `headers` Site check holds the expected values; change both together. No `script-src`: see #11 first.
- **Styles**: `src/styles/app.css` holds the Console tokens (mapped into Tailwind with `@theme inline`) and the fontsource imports.
- **Pixel** (#43), the owner's cat: `src/components/Pixel.tsx` (the drawing as JSX, the click/tap wake and the
  once-per-visit greeting) and `src/styles/pixel.css` (palette derived from the Console tokens; every motion keyed on
  `data-state`, under `prefers-reduced-motion: no-preference`). `SiteLayout` renders two instances
  (`data-place="sidebar"|"bar"`), so the clip id comes from `useId`, and only the instance on screen greets. The `pixel`
  check pins the markup: decorative, loads nothing, at most 3 KB gzipped, never named in the JSON-LD or `llms.txt`.
  Motion, greeting, the top-bar tap and print are checked by hand. He leaves the sidebar below 560px of window height,
  which fits up to five socials: measure again (see `pixel.css`) when socials or nav entries are added.

## Content foundation

All owner-editable Content lives in `src/content/`, one module per thing (spec "Content model", shapes in #12).
Agents write **only Placeholders**, never personal Content; the only real value is the name "Lionel Mottet".

- `types.ts`: `Placeholder`, `placeholder(hint)` (the one way to create one), `isPlaceholder`, `Localized<T>` (one value
  per Locale, each may be a Placeholder, or a whole-field Placeholder; a missing Locale fails `tsc`), `Prose`, `Url`, and
  `localize(value, locale)`. `types.type-test.ts` holds the expected-error type tests.
- Modules so far: `profile.ts` (name, headline, short bio, bio, socials), `pages.ts` (`pageMeta`: title and description
  per indexable Page id, `satisfies Record<IndexablePageId, PageMeta>`, so a new indexable Page fails `tsc` until it has
  an entry; Not Found has none), `launch.ts`
  (`ALLOW_PLACEHOLDERS`).
- **Adding a module** (projects, initiatives, stack, influences): a new file `src/content/<thing>.ts` that exports its
  interface and `export const <thing> = [...] satisfies <Thing>[]`, in file order (never sorted). Import values only
  from `./types.ts` (with the `.ts` extension); `import type` from the Page registry (`../site/pages.ts`, e.g.
  `IndexablePageId` in `pages.ts`) is fine. Never import `src/paraglide/*` at runtime (`import type` is fine): the Site
  check and post-build steps load Content under plain Node. No need to touch the other modules.
- **Rendering**: page bodies show Content through `<Text value={…} />` (plain or Localized strings) and
  `<Prose value={…} />` (Prose fields) from `src/components/`. Both resolve the current Locale and render a Placeholder
  through `PlaceholderText` (muted, dashed, `data-placeholder`), which is the only Placeholder markup in a Page body.
  A Placeholder `Url` renders no link. `renderProse` (`src/components/render-prose.ts`, plain `.ts`) is the renderer:
  blank line = paragraph, `- ` lines = list, `[text](url)` (http(s) or site-relative only), `**strong**`, `*em*`; raw
  HTML is escaped. Meta tags (#37) render `[placeholder] <hint>`; JSON-LD and `llms.txt` omit Placeholders.
  `<Prose>` emits block elements (`<p>`, `<ul>`): never put it inside a `<p>`.
- **Launch gate**: `ALLOW_PLACEHOLDERS` (`src/content/launch.ts`) is published by the post-build step `build-info.ts`
  as `/build-info.json`. The `placeholders` check reads it from the served Site (fails if missing), always prints the
  count (`data-placeholder` elements plus `<title>`/`meta[content]` containing `[placeholder]`), and fails when it is
  `false` and the count is above zero.
- Site check hooks used by Home: `h1`, `main [data-profile="headline"|"short-bio"]`, `main [data-socials] [data-social]`,
  and the Featured Initiatives `main [data-featured-initiatives] [data-initiative]` (`[data-initiative-title]`,
  `[data-initiative-outcome]`), in file order, before the Featured Projects.
  Socials also render in the sidebar foot and mobile menu (`SiteLayout`'s `menuExtra`, set in `__root.tsx`).
- About (#36): modules `initiatives.ts` (no org, role or date fields; `about.type-test.ts` proves it), `stack.ts`,
  `influences.ts` (`influenceDomain(url)` derives the shown domain, host without `www.`; never add a domain field).
  Hooks: `main [data-about-section="bio"|"initiatives"|"stack"|"influences"]` in that order, entries `[data-initiative]`,
  `[data-stack-category]` / `[data-stack-item]`, `[data-influence]` / `[data-influence-domain]`. The `about` check also
  fails on career wording in `main`, title or description, per Locale: CV, curriculum vitae, English résumé/resume as a
  document (French "résumé" is a summary and passes), employer phrases (worked at, employé chez, job title, intitulé de
  poste) and year ranges (`2019–2023`, `2015 - present`). Placeholder hints must avoid those too. Role, career, education
  and formation are allowed.
- Projects (`projects.ts`, rendered by `ProjectList`): `main [data-projects] [data-project="<id>"]` on the Projects Page,
  `main [data-featured-projects] [data-project]` on Home (no description there). In an entry: `[data-project-field]`
  (name, year, summary, description), `[data-project-tech] li`, `[data-project-link="<kind>"]`, labelled by the UI String
  `project_link_<kind>`; a Placeholder URL shows the label plus Placeholder text, never an `<a>`.

## Gotchas

- `src/routeTree.gen.ts` is committed (tsc runs before the build). It is regenerated by `vite build`/`vite dev`; on a
  merge conflict, take either side and rerun `pnpm run build`.
- `src/paraglide/` is generated and git-ignored; run `pnpm run paraglide` after a fresh clone before lint or tsc.
- Tailwind must not scan `dist/` (`@source not` in `app.css`). If it does, the client and SSR builds hash the CSS
  differently and the prerendered HTML links a stylesheet that does not exist. The `look` check catches it.
- Paraglide `trailingSlash: 'never'` (in `paraglide.config.ts`) is required: without it, `localizeUrl('/')` in `fr` gives
  `/fr/`, so every `<Link>` to Home on French Pages pointed at a 307. Build Locale paths with `localizePath`
  (`src/site/locales.ts`) rather than Paraglide's `localizeHref` in head/sitemap/llms.txt code.
- TanStack `<Link>` matches fuzzily by default (`/` is active everywhere): pass `activeOptions={{ exact: true }}`.
- `inlang check` runs every rule, including unused messages, and only sees static `m.key()` calls (never `m[key]()`).
- pnpm 12 blocks dependency build scripts unless listed under `allowBuilds` in `pnpm-workspace.yaml`.
- The pre-commit hook runs `lint-staged --no-stash`: worktrees share one stash stack, so lint-staged must not push backups to it.
- Node is pinned in `.node-version` (24, read by CI's `pnpm/setup`); `engines` is only a floor so newer local Node still works.
- `husky` sets `core.hooksPath` in the shared `.git/config`, so it also applies to other worktrees.
- Node runs the `.ts` scripts directly (type stripping): use erasable syntax only and `.ts` extensions in relative imports
  of files that Node loads.

## CI

`.github/workflows/deploy.yml`, job `check` (no secrets). It uploads `dist/client` as the artifact **`site`**, which the
`preview` and `deploy` jobs download instead of rebuilding.

- `preview` (same-repo, non-Dependabot PRs): `wrangler preview --name pr-<N>`, Site check against this run's deployment
  URL, one sticky PR comment. URLs come from wrangler's ND-JSON output file (`type: "preview"`, `preview_urls[0]` and
  `deployment_urls[0]`), never from `--json` on stdout.
- `deploy` (`main` push or `workflow_dispatch` on `main`): `wrangler deploy`, then the Site check against production.
- `cleanup` (PR closed): `wrangler preview delete`.
- Cloudflare secrets go on the wrangler step's `env:` only. Never give wrangler (or wrangler-action) a GitHub token.
- Every action is pinned by SHA with a version comment; Dependabot (`.github/dependabot.yml`) bumps them and npm.
- Lint the workflow with actionlint (shellcheck on PATH) after editing it.
