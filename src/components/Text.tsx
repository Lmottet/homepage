import { isPlaceholder, localize, type Localized, type Placeholder } from '../content/types';
import { getLocale } from '../paraglide/runtime';

/** The one way a Page body shows a Placeholder: its hint, muted and dashed, marked with `data-placeholder`. */
export function PlaceholderText({ placeholder }: Readonly<{ placeholder: Placeholder }>) {
  return (
    <span data-placeholder className='rounded-console border border-dashed border-line px-1 text-muted italic'>
      {placeholder.hint}
    </span>
  );
}

/** Plain Content text in the current Locale: an invariant string, a Localized field, or a Placeholder. */
export function Text({ value }: Readonly<{ value: string | Placeholder | Localized<string> }>) {
  const shown = typeof value === 'string' ? value : localize(value, getLocale());
  return isPlaceholder(shown) ? <PlaceholderText placeholder={shown} /> : shown;
}
