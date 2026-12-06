// The owner's profile: who they are, shown on Home (bio block, socials), in the sidebar and in machine-readable outputs.
// Every field except `name` stays a Placeholder until the owner writes it. Never invent personal Content.
import { type Localized, type Placeholder, type Prose, type Url } from './types.ts';

export interface Social {
  /** Network name as displayed (invariant across Locales), e.g. "GitHub". */
  network: string | Placeholder;
  url: Url;
  handle: string | Placeholder;
}

export interface Profile {
  /** The owner's name: the `h1` on Home, the sidebar and top bar, the document title. */
  name: string;
  headline: Localized<string>;
  shortBio: Localized<string>;
  /** Long bio, shown on the About Page. */
  bio: Localized<Prose>;
  /** In file order. */
  socials: readonly Social[];
}

export const profile = {
  name: 'Lionel Mottet',
  headline: {
    en: 'Developer. I bring new practices to teams, and teach them.',
    fr: "Développeur. J'apporte de nouvelles pratiques aux équipes, et je les enseigne.",
  },
  shortBio: {
    en: 'I keep up with best practices and industry trends, push them forward and lead the way. I brought React, React Native, GitHub Actions and Terraform to my team, always with a strong focus on teaching.',
    fr: "Je suis de près les bonnes pratiques et les tendances du secteur, je les fais avancer et j'ouvre la voie. J'ai fait adopter React, React Native, GitHub Actions et Terraform à mon équipe, toujours avec une grande place pour la pédagogie.",
  },
  bio: {
    en: `My main strength is keeping up with best practices and where the industry is heading, then pushing them forward and leading the way for the team.

I put a strong emphasis on teaching. A new technology only sticks when the whole team understands it, so I set up the tooling and conventions, and I take the time to explain them.

What drives me is clean code, and knowing that what I write will be used and useful. I started in banking, in Java and Spring Boot, on digital onboarding and payments. Since then I have built web and mobile apps in .NET, React and React Native, and I now spend a lot of my time on CI/CD, infrastructure as code and AI coding agents.`,
    fr: `Ma principale force : suivre les bonnes pratiques et la direction que prend le secteur, puis les faire avancer et ouvrir la voie pour l'équipe.

Je mets un fort accent sur la pédagogie. Une nouvelle technologie ne s'installe que si toute l'équipe la comprend : je mets en place l'outillage et les conventions, et je prends le temps de les expliquer.

Ce qui me motive : écrire du code propre, et savoir qu'il sera utilisé et utile. J'ai commencé dans la banque, en Java et Spring Boot, sur l'onboarding digital et les paiements. Depuis, j'ai construit des applications web et mobiles en .NET, React et React Native, et je consacre aujourd'hui une bonne part de mon temps au CI/CD, à l'infrastructure as code et aux agents de code IA.`,
  },
  socials: [
    { network: 'GitHub', url: 'https://github.com/Lmottet', handle: 'Lmottet' },
    { network: 'LinkedIn', url: 'https://www.linkedin.com/in/lionel-mottet/', handle: 'lionel-mottet' },
  ],
} satisfies Profile;
