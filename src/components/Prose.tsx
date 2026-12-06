import { isPlaceholder, localize, type Localized, type Placeholder, type Prose as ProseSource } from '../content/types';
import { getLocale } from '../paraglide/runtime';
import { renderProse } from './render-prose';
import { PlaceholderText } from './Text';

/** A Prose field in the current Locale, rendered as paragraphs and lists; a Placeholder renders through PlaceholderText. */
export function Prose({ value }: Readonly<{ value: ProseSource | Placeholder | Localized<ProseSource> }>) {
  const shown = typeof value === 'string' ? value : localize(value, getLocale());
  return isPlaceholder(shown) ? (
    <p>
      <PlaceholderText placeholder={shown} />
    </p>
  ) : (
    <>{renderProse(shown)}</>
  );
}
