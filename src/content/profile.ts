// The owner's profile: who they are, shown on Home (bio block, socials), in the sidebar and in machine-readable outputs.
// Every field except `name` stays a Placeholder until the owner writes it. Never invent personal Content.
import { placeholder, type Localized, type Placeholder, type Prose, type Url } from './types.ts';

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
  headline: placeholder('one-line headline'),
  shortBio: placeholder('short bio, 2 to 3 sentences'),
  bio: placeholder('long bio, a few paragraphs'),
  socials: [{ network: placeholder('network'), url: placeholder('profile URL'), handle: placeholder('handle') }],
} satisfies Profile;
