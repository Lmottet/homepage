# URL scheme for Localized Pages

Locales are `en` (the Default Locale, with no prefix) and `fr` (prefixed `/fr`). Paths use the same English slugs in every Locale (`/projects`, `/fr/projects`). Canonical URLs have no trailing slash, except the root `/`. URLs are public and get indexed, so changing any of this later would mean redirects and lost search ranking.

## Decision

- **Route tree:** file routes don't include the Locale (`/`, `/projects`, `/about`, `/404`; there is no Contact Page, see the amendment below). The Locale prefix is added and removed by Paraglide's Router `rewrite` (`deLocalizeUrl`/`localizeUrl`), not by a `{-$locale}` segment. An optional segment matches *any* first segment (`/xyz` would render Home with `lang="xyz"`). With `rewrite`, an unknown prefix just doesn't match.
- **Shared slugs:** paths are not localized per Locale (no `/fr/projets`). Localized slugs would need Paraglide `urlPatterns`, a URLPattern polyfill, and a slug table behind every switcher and hreflang link. On a site this small, that gains almost no SEO.
- **Trailing slash:** Workers `html_handling: "drop-trailing-slash"`, set explicitly. TanStack Start keeps its default `autoSubfolderIndex: true` (`fr/projects/index.html`), Router uses `trailingSlash: 'never'` and Paraglide keeps its defaults. Every other spelling (`/fr/`, `/fr/projects/`, `…/index.html`) gets a 307 to the canonical URL. The verify script fails if a Page exists as both `x.html` and `x/index.html`.
- **Canonical / hreflang / sitemap:** Canonical URL = `SITE_URL` + path. Every indexable Localized Page lists hreflang for `en`, `fr` and `x-default`, with `x-default` pointing at `en`. The sitemap has one `<url>` per indexable Localized Page, each with the same alternates.
- **Not Found Page:** a `/404` route that returns 200 is emitted as flat `404.html` and `fr/404.html`. Cloudflare's `404-page` serves the nearest ancestor with status 404, so `/fr/anything` gets the French Not Found Page and everything else gets the `en` one. The 404 UI *is* the root `notFoundComponent`, so hydration matches. It is `noindex` and not in the sitemap.
- **Language switcher:** plain `<a href={localizeHref(pathname, { locale })}>` on every Page, the Not Found Page included.
- **Page registry:** one typed list of Pages (path, indexable or not), crossed with the Locales from `project.inlang/settings.json`. It feeds the prerender `pages` list, sitemap, head/hreflang, nav, `llms.txt` and the verify script.

## Considered Options

- `{-$locale}` optional segment: rejected, because the param needs a check and prerender auto-discovery skips it anyway.
- `autoSubfolderIndex: false` (`fr/projects.html`) under the default `auto-trailing-slash`: it would work, but it depends on `auto`'s heuristics, and only the `drop-trailing-slash` + `index.html` pairing was tested end to end.

## Amendment (2026-11-29): no Contact Page

The Contact Page is dropped. The Site publishes no email address at all, so Contact would only repeat the socials already linked from Home. Indexable Pages are Home, Projects and About, so the sitemap has 6 `<url>` entries (3 × 2 Locales). See [What shapes do the Content files have?](https://github.com/Lmottet/homepage/issues/12).
