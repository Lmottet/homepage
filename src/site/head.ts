// Static head tags of an indexable Localized Page: title, description, Open Graph, Twitter card, canonical, hreflang, JSON-LD.
// Absolute URLs come from urls.ts (the Site URL). The Not Found head stays in the root route: see isNotFoundPage.
import { pageMeta } from '../content/pages.ts';
import { profile } from '../content/profile.ts';
import { isPlaceholder, localize, type Locale, type Localized } from '../content/types.ts';
import { OG_IMAGE } from './config.ts';
import { jsonLd } from './discovery.ts';
import { locales, ogLocales } from './locales.ts';
import { pages, type IndexablePage } from './pages.ts';
import { absoluteUrl, alternates, canonicalUrl } from './urls.ts';

/** Meta tags show a Placeholder as `[placeholder] <hint>`, which the launch gate counts. */
function metaText(value: Localized<string>, locale: Locale): string {
  const shown = localize(value, locale);
  return isPlaceholder(shown) ? `[placeholder] ${shown.hint}` : shown;
}

/** The indexable Page a route renders, from its route id (file routes are keyed by their Default Locale path). */
export function indexablePageForRoute(routeId: string | undefined): IndexablePage | undefined {
  return pages.find((page): page is IndexablePage => page.indexable && page.path === routeId);
}

export function pageHead(page: IndexablePage, locale: Locale) {
  const { title: titleValue, description: descriptionValue } = pageMeta[page.id];
  const title = metaText(titleValue, locale);
  const description = metaText(descriptionValue, locale);
  const url = canonicalUrl(page.path, locale);
  const image = absoluteUrl(OG_IMAGE.path);
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: profile.name },
      { property: 'og:locale', content: ogLocales[locale] },
      ...locales.filter((other) => other !== locale).map((other) => ({ property: 'og:locale:alternate', content: ogLocales[other] })),
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: String(OG_IMAGE.width) },
      { property: 'og:image:height', content: String(OG_IMAGE.height) },
      { name: 'twitter:card', content: 'summary_large_image' },
      // Rendered as <script type="application/ld+json">, with <, > and & escaped as \u sequences (still valid JSON).
      { 'script:ld+json': jsonLd(page.id, locale) },
    ],
    links: [{ rel: 'canonical', href: url }, ...alternates(page.path).map(({ hreflang, href }) => ({ rel: 'alternate', hrefLang: hreflang, href }))],
  };
}
