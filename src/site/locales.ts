// Locales come from the inlang project, the single source of truth.
// This file must not import generated Paraglide code: vite.config.ts and the Site check load it before any compile.
// JSON imports widen Locale codes to `string`, so the union is spelled out here and checked against the settings at load
// time; `locales.type-test.ts` proves it equals Paraglide's `Locale`.
import settings from '../../project.inlang/settings.json' with { type: 'json' };

const LOCALES = ['en', 'fr'] as const;

/** A Locale code, as in `project.inlang/settings.json`. */
export type Locale = (typeof LOCALES)[number];

const settingsBaseLocale = LOCALES.find((locale) => locale === settings.baseLocale);
if (settingsBaseLocale === undefined || settings.locales.join(',') !== LOCALES.join(',')) {
  throw new Error(`src/site/locales.ts lists ${LOCALES.join(', ')}; project.inlang/settings.json lists ${settings.locales.join(', ')}`);
}

export const locales: readonly Locale[] = LOCALES;
export const baseLocale: Locale = settingsBaseLocale;

/** Open Graph locale (`language_TERRITORY`) of each Locale, for `og:locale` and `og:locale:alternate`. */
export const ogLocales: Readonly<Record<Locale, string>> = { en: 'en_US', fr: 'fr_FR' };

/** `/` stays `/` for the Default Locale and becomes `/fr` (never `/fr/`) for the others. */
export function localizePath(path: string, locale: string): string {
  if (locale === baseLocale) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}
