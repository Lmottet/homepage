// The Content model shared by every Content module (profile, pages, projects, initiatives, stack, influences).
// Node loads this file (Site check, post-build steps): keep it free of JSX and runtime imports of generated code.
import type { Locale } from '../paraglide/runtime.js';

/** Content the owner has not written yet. Never invent personal Content: write a Placeholder with a hint instead. */
export interface Placeholder {
  readonly kind: 'placeholder';
  /** What the owner should write here, e.g. "one-line headline". Shown on Pages until replaced. */
  readonly hint: string;
}

/** The one way to create a Placeholder. */
export function placeholder(hint: string): Placeholder {
  return { kind: 'placeholder', hint };
}

export function isPlaceholder(value: unknown): value is Placeholder {
  return typeof value === 'object' && value !== null && (value as { kind?: unknown }).kind === 'placeholder';
}

/**
A translated field: one value per Locale (any of which may be a Placeholder), or a whole-field Placeholder.
A real value in one Locale requires every other Locale, so a missing translation fails `tsc`.
*/
export type Localized<T> = Readonly<Record<Locale, T | Placeholder>> | Placeholder;

/**
Long text in a Markdown subset, rendered at build time by the Prose renderer:
a blank line starts a paragraph; `[text](url)` links; `*emphasis*` and `**strong**`; lines starting with `- ` form a list.
Raw HTML is never rendered as HTML.
*/
// eslint-disable-next-line sonarjs/redundant-type-aliases -- the name documents which fields are Prose
export type Prose = string;

/** URLs are invariant across Locales and may be a Placeholder until the owner supplies them. */
export type Url = string | Placeholder;

/** The value of a Localized field in one Locale (a Placeholder stays a Placeholder). */
export function localize<T>(value: Localized<T>, locale: Locale): T | Placeholder {
  return isPlaceholder(value) ? value : value[locale];
}

export { type Locale } from '../paraglide/runtime.js';
