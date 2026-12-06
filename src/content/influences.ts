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
  {
    name: 'Matt Pocock',
    url: 'https://github.com/mattpocock',
    note: {
      en: 'I have followed his work since I chose TypeScript for our first React projects, and learned a lot from it. His writing shaped much of how I approach AI-based engineering too: my daily workflow leans heavily on his skills.',
      fr: "Je suis son travail depuis que j'ai choisi TypeScript pour nos premiers projets React, et j'en ai beaucoup appris. Ce qu'il publie a aussi largement façonné ma façon d'aborder l'ingénierie avec l'IA : mon workflow quotidien repose largement sur ses skills.",
    },
  },
  {
    name: 'TanStack',
    url: 'https://tanstack.com',
    note: {
      en: 'I admire their work, their philosophy and their work ethic. I love building with their tools: they give me great developer experience, and I trust the quality I can deliver with them.',
      fr: "J'admire leur travail, leur philosophie et leur éthique de travail. J'aime construire avec leurs outils : ils m'offrent une excellente expérience de développement, et j'ai confiance dans la qualité que je peux livrer avec eux.",
    },
  },
  {
    name: 'Alexandre Grison',
    url: 'https://github.com/agrison',
    note: {
      en: 'A close colleague who mentored me early on. I learned a lot from him, and from his mindset about code and self-improvement.',
      fr: "Un collègue proche qui m'a servi de mentor à mes débuts. J'ai beaucoup appris de lui, et de son état d'esprit sur le code et l'amélioration continue.",
    },
  },
] satisfies Influence[];
