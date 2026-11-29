// Type-level tests, checked by `tsc` (no test runner). Each `@ts-expect-error` sits alone on the line it guards,
// so only the error under test can satisfy it. Nothing imports this file.
import { placeholder, type Localized, type Url } from './types.ts';

/** A full record (one value per Locale) passes. */
export const fullRecord: Localized<string> = { en: 'hello', fr: 'bonjour' };

/** A whole-field Placeholder passes. */
export const wholeField: Localized<string> = placeholder('one-line headline');

/** One Locale may still be a Placeholder while the other is written. */
export const onePlaceholderLocale: Localized<string> = { en: 'hello', fr: placeholder('French translation') };

/** A URL may be a Placeholder. */
export const placeholderUrl: Url = placeholder('profile URL');

// @ts-expect-error -- a real value in one Locale requires the other
export const englishOnly: Localized<string> = { en: 'hello' };

// @ts-expect-error -- a real value in one Locale requires the other
export const frenchOnly: Localized<string> = { fr: 'bonjour' };

// @ts-expect-error -- a Placeholder is built through placeholder(), never as a bare string
export const bareHint: Localized<string> = 'hello';
