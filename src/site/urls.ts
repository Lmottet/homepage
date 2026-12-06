// Absolute URLs of Localized Pages. Every one is built from SITE_URL, never from a request origin (the prerenderer runs
// on 127.0.0.1). Used by head tags, the sitemap (vite.config.ts) and post-build steps: keep it free of Content and Paraglide.
import { SITE_URL } from './config.ts';
import { baseLocale, locales, localizePath } from './locales.ts';

/** Absolute URL on the Site URL for a public path: `/` keeps its slash, every other path has none. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/** The Canonical URL of a Page (by its Default Locale path) in a Locale. */
export function canonicalUrl(pagePath: string, locale: string): string {
  return absoluteUrl(localizePath(pagePath, locale));
}

/** hreflang alternates of a Page: one per Locale, plus `x-default` pointing to the Default Locale. */
export function alternates(pagePath: string): { hreflang: string; href: string }[] {
  return [
    ...locales.map((locale) => ({ hreflang: locale, href: canonicalUrl(pagePath, locale) })),
    { hreflang: 'x-default', href: canonicalUrl(pagePath, baseLocale) },
  ];
}
