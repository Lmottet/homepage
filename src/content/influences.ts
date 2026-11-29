// Influences: people, books or sites the owner credits as shaping their work. Listed on the About Page, in file order.
// The displayed domain is derived from the URL (`influenceDomain`), never typed. Every entry stays a Placeholder until
// the owner writes it. Never invent personal Content.
import { isPlaceholder, placeholder, type Localized, type Placeholder, type Url } from './types.ts';

export interface Influence {
  /** As displayed, invariant across Locales. */
  name: string | Placeholder;
  url: Url;
  note?: Localized<string>;
}

/** The domain shown next to an Influence: the URL's host without a leading `www.`. A Placeholder URL has a Placeholder domain. */
export function influenceDomain(url: Url): string | Placeholder {
  const domain = isPlaceholder(url) ? placeholder('domain, derived from the URL') : new URL(url).hostname.replace(/^www\./, '');
  return domain;
}

export const influences = [
  { name: placeholder('book, talk or person'), url: placeholder('link URL'), note: placeholder('why it matters, one line') },
  { name: placeholder('blog or site'), url: placeholder('link URL'), note: placeholder('why it matters, one line') },
] satisfies Influence[];
