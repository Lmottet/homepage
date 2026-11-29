// The Page registry: the single list of Pages. Prerender, navigation, sitemap, head tags, llms.txt and the Site check
// all derive from it. Adding a Page = adding one entry to `pages`.
// This file must not import generated Paraglide code (see locales.ts).
import { locales, localizePath } from './locales.ts';

export interface PageDefinition {
  id: string;
  /** Path in the Default Locale, without a trailing slash except for `/`. */
  path: string;
  /** Indexable Pages get canonical/hreflang and a sitemap entry. */
  indexable: boolean;
}

export const pages = [
  {
    id: 'home',
    path: '/',
    indexable: true,
  },
] as const satisfies readonly PageDefinition[];

export type PageId = (typeof pages)[number]['id'];

export interface LocalizedPage {
  page: PageDefinition;
  locale: string;
  /** Public path of this Localized Page, e.g. `/fr`. */
  path: string;
}

/** Every Page × Locale, in registry order then Locale order. */
export function localizedPages(): LocalizedPage[] {
  return pages.flatMap((page) => locales.map((locale) => ({ page, locale, path: localizePath(page.path, locale) })));
}
