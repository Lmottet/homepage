// The stack: what the owner works with, grouped in categories. Shown as a grid of cards on the About Page and read by
// machine-readable outputs, in file order. Every entry stays a Placeholder until the owner writes it.
import { placeholder, type Localized, type Placeholder } from './types.ts';

export interface StackCategory {
  label: Localized<string>;
  /** Tech names, invariant across Locales, in file order. */
  items: readonly (string | Placeholder)[];
}

export const stack = [
  { label: placeholder('category, e.g. languages'), items: [placeholder('item'), placeholder('item'), placeholder('item')] },
  { label: placeholder('category, e.g. frameworks'), items: [placeholder('item'), placeholder('item')] },
  { label: placeholder('category, e.g. tools'), items: [placeholder('item'), placeholder('item')] },
] satisfies StackCategory[];
