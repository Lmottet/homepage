// The owner's Projects: every one on the Projects Page, the `featured` ones also on Home. Both in file order, never sorted.
// Every field stays a Placeholder until the owner writes it. Never invent Projects.
import { placeholder, type Localized, type Placeholder, type Prose, type Url } from './types.ts';

/** Link label comes from UI Strings by kind (`project_link_<kind>`). */
export type ProjectLinkKind = 'repo' | 'live' | 'article';

export interface ProjectLink {
  kind: ProjectLinkKind;
  url: Url;
}

export interface Project {
  /** Stable identifier (the `data-project` attribute). Never shown, never translated. */
  id: string;
  /** Invariant across Locales. */
  name: string | Placeholder;
  /** YYYY, invariant across Locales. */
  year: string | Placeholder;
  /** Tech names, invariant across Locales, in file order. */
  tech: readonly (string | Placeholder)[];
  /** In file order. */
  links: readonly ProjectLink[];
  /** Also shown on Home as a Featured Project. */
  featured: boolean;
  summary: Localized<string>;
  /** Longer description, shown on the Projects Page only. */
  description?: Localized<Prose>;
}

export const projects = [
  {
    id: 'placeholder-project-1',
    name: placeholder('Project name'),
    year: placeholder('YYYY'),
    tech: [placeholder('tech'), placeholder('tech')],
    links: [
      { kind: 'repo', url: placeholder('repository URL') },
      { kind: 'live', url: placeholder('live URL') },
    ],
    featured: true,
    summary: placeholder('one-sentence summary'),
    description: placeholder('longer description, a paragraph or two'),
  },
  {
    id: 'placeholder-project-2',
    name: placeholder('Project name'),
    year: placeholder('YYYY'),
    tech: [placeholder('tech')],
    links: [{ kind: 'article', url: placeholder('article URL') }],
    featured: false,
    summary: placeholder('one-sentence summary'),
  },
  {
    id: 'placeholder-project-3',
    name: placeholder('Project name'),
    year: placeholder('YYYY'),
    tech: [placeholder('tech'), placeholder('tech')],
    links: [{ kind: 'repo', url: placeholder('repository URL') }],
    featured: true,
    summary: placeholder('one-sentence summary'),
  },
] satisfies Project[];
