// The Page registry: the single list of Pages. Prerender, navigation, sitemap, head tags, llms.txt and the Site check
// all derive from it. Adding a Page = adding one entry to `pages`.
// This file must not import generated Paraglide code (see locales.ts).
import { locales, localizePath, type Locale } from './locales.ts';

export interface PageDefinition {
  id: string;
  /** Path in the Default Locale, without a trailing slash except for `/`. */
  path: string;
  /** Indexable Pages get canonical/hreflang and a sitemap entry. */
  indexable: boolean;
  /** Listed in the nav (sidebar and mobile menu), in registry order. Needs a label in `src/components/page-labels.ts`. */
  inNav: boolean;
}

export const pages = [
  {
    id: 'home',
    path: '/',
    indexable: true,
    inNav: true,
  },
  {
    id: 'about',
    path: '/about',
    indexable: true,
    inNav: true,
  },
  {
    id: 'projects',
    path: '/projects',
    indexable: true,
    inNav: true,
  },
  {
    // Not Found: prerendered as flat `404.html` / `fr/404.html`, which Workers serve with status 404 for unknown URLs.
    id: 'notFound',
    path: '/404',
    indexable: false,
    inNav: false,
  },
] as const satisfies readonly PageDefinition[];

export type PageId = (typeof pages)[number]['id'];

/** A Page with a Canonical URL, head tags and a sitemap entry. */
export type IndexablePage = Extract<(typeof pages)[number], { indexable: true }>;

export type IndexablePageId = IndexablePage['id'];

/** A Page listed in the nav. */
export type NavPage = Extract<(typeof pages)[number], { inNav: true }>;

/** The nav Pages, in registry order. */
export const navPages: readonly NavPage[] = pages.filter((page): page is NavPage => page.inNav);

export interface LocalizedPage {
  page: PageDefinition;
  locale: Locale;
  /** Public path of this Localized Page, e.g. `/fr`. */
  path: string;
}

/** Every Page × Locale, in registry order then Locale order. */
export function localizedPages(): LocalizedPage[] {
  return pages.flatMap((page) => locales.map((locale) => ({ page, locale, path: localizePath(page.path, locale) })));
}
