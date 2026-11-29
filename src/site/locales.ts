// Locales come from the inlang project, the single source of truth.
// This file must not import generated Paraglide code: vite.config.ts and the Site check load it before any compile.
// JSON imports widen Locale codes to `string`; UI code that wants `'en' | 'fr'` imports `Locale` from `src/paraglide/runtime`.
import settings from '../../project.inlang/settings.json' with { type: 'json' };

export const locales: readonly string[] = settings.locales;
export const baseLocale: string = settings.baseLocale;

/** `/` stays `/` for the Default Locale and becomes `/fr` (never `/fr/`) for the others. */
export function localizePath(path: string, locale: string): string {
  if (locale === baseLocale) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}
