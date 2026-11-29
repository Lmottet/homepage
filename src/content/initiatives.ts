// Initiatives: work the owner drove that changed how a team builds software (a stack direction, a dev practice).
// Shown on the About Page, in file order. Never tied to an org, a role or dates: the type has no field for them.
// Every entry stays a Placeholder until the owner writes it. Never invent personal Content.
import { placeholder, type Localized, type Placeholder, type Prose } from './types.ts';

export interface Initiative {
  title: Localized<string>;
  description: Localized<Prose>;
  /** Tech names, invariant across Locales, in file order. */
  tech?: readonly (string | Placeholder)[];
}

export const initiatives = [
  {
    title: placeholder('Initiative title'),
    description: placeholder('what changed in how the team builds software, and why'),
    tech: [placeholder('tech'), placeholder('tech')],
  },
  {
    title: placeholder('Initiative title'),
    description: placeholder('what changed in how the team builds software, and why'),
  },
] satisfies Initiative[];
