// Per-Page meta: the title and description each Page shows in search results and share cards.
// Keyed by indexable Page id from the Page registry: an indexable Page added to `src/site/pages.ts` fails `tsc` here until
// it has an entry. The Not Found Page has none: its title is the UI String `not_found_title`.
import type { IndexablePageId } from '../site/pages.ts';
import { type Localized } from './types.ts';

export interface PageMeta {
  title: Localized<string>;
  description: Localized<string>;
}

export const pageMeta = {
  home: {
    title: { en: 'Lionel Mottet, developer', fr: 'Lionel Mottet, développeur' },
    description: {
      en: 'Developer in .NET / C#, React and React Native. I bring new practices to teams, from React and Terraform to AI coding agents, and teach them.',
      fr: "Développeur .NET / C#, React et React Native. J'apporte de nouvelles pratiques aux équipes, de React et Terraform aux agents de code IA, et je les enseigne.",
    },
  },
  projects: {
    title: { en: 'Projects | Lionel Mottet', fr: 'Projets | Lionel Mottet' },
    description: {
      en: 'What I have built: online account opening for a bank, payment software on a mainframe, and web and mobile platforms in .NET / C#, React and React Native.',
      fr: "Ce que j'ai construit : une ouverture de compte en ligne pour une banque, des logiciels de paiement sur mainframe, et des plateformes web et mobiles en .NET / C#, React et React Native.",
    },
  },
  about: {
    title: { en: 'About | Lionel Mottet', fr: 'À propos | Lionel Mottet' },
    description: {
      en: 'How I work: keeping up with best practices, bringing them to my team and teaching them. My initiatives, my stack, and the people who shaped me.',
      fr: "Ma façon de travailler : suivre les bonnes pratiques, les apporter à mon équipe et les enseigner. Mes initiatives, ma stack, et les personnes qui m'ont marqué.",
    },
  },
} satisfies Record<IndexablePageId, PageMeta>;
