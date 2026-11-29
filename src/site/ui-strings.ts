// UI Strings read straight from the message files, for code that runs under plain Node without Paraglide (the Site check,
// post-build steps). Pages use Paraglide's `m.key()` instead.
import en from '../../messages/en.json' with { type: 'json' };
import fr from '../../messages/fr.json' with { type: 'json' };
import type { Locale } from './locales.ts';

/** Every UI String per Locale, keyed by message key. A Locale missing here fails `tsc`. */
export const uiStrings: Readonly<Record<Locale, Readonly<Record<string, string>>>> = { en, fr };

/** One UI String; throws when the key is missing in that Locale. */
export function uiString(locale: Locale, key: string): string {
  const value = uiStrings[locale][key];
  if (!value) throw new Error(`UI String ${key} missing for ${locale}`);
  return value;
}
