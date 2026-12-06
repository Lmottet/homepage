// Machine-readable facts about the owner for AI systems and search engines: JSON-LD (in each Page's head, see head.ts)
// and llms.txt (post-build step). Built only from real Content: every Placeholder field or entry is left out, never
// rendered as `[placeholder]` or as its hint (spec "SEO and GEO"). Node loads this file: no JSX, no Paraglide at runtime.
import { influences as siteInfluences, type Influence } from '../content/influences.ts';
import { initiatives as siteInitiatives, type Initiative } from '../content/initiatives.ts';
import { pageMeta as sitePageMeta, type PageMeta } from '../content/pages.ts';
import { profile as siteProfile, type Profile } from '../content/profile.ts';
import { projects as siteProjects, type Project } from '../content/projects.ts';
import { stack as siteStack, type StackCategory } from '../content/stack.ts';
import { isPlaceholder, localize, type Locale, type Localized, type Placeholder } from '../content/types.ts';
import { pages, type IndexablePage, type IndexablePageId } from './pages.ts';
import { absoluteUrl, canonicalUrl } from './urls.ts';

/** The Content these outputs read. The Site passes its own; the Site check passes a sample to prove the omissions. */
export interface DiscoveryContent {
  profile: Profile;
  stack: readonly StackCategory[];
  projects: readonly Project[];
  initiatives: readonly Initiative[];
  influences: readonly Influence[];
  pageMeta: Readonly<Record<IndexablePageId, PageMeta>>;
}

export const siteContent: DiscoveryContent = {
  profile: siteProfile,
  stack: siteStack,
  projects: siteProjects,
  initiatives: siteInitiatives,
  influences: siteInfluences,
  pageMeta: sitePageMeta,
};

const PERSON_ID = absoluteUrl('/#person');
const WEBSITE_ID = absoluteUrl('/#website');

const indexablePages = pages.filter((page): page is IndexablePage => page.indexable);

/** A real value, or `undefined` for a Placeholder (the field or entry is then left out). */
function real<T>(value: T | Placeholder | undefined): T | undefined {
  return value === undefined || isPlaceholder(value) ? undefined : value;
}

function realIn<T>(value: Localized<T> | undefined, locale: Locale): T | undefined {
  return value === undefined ? undefined : real(localize(value, locale));
}

function realItems<T>(values: readonly (T | Placeholder)[]): T[] {
  return values.filter((value): value is T => !isPlaceholder(value));
}

/** A list, or `undefined` when empty, so an empty `sameAs`/`knowsAbout` is left out rather than emitted as `[]`. */
const nonEmpty = <T>(values: T[]): T[] | undefined => (values.length > 0 ? values : undefined);

/** The entries that are there: a left-out (Placeholder) entry is `undefined`. */
const present = <T>(values: (T | undefined)[]): T[] => values.filter((value): value is T => value !== undefined);

/** The object without its `undefined` (Placeholder) properties, so the key is gone from the value, not only from its JSON. */
function withoutUndefined(node: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(node).filter(([, value]) => value !== undefined));
}

// ---------------------------------------------------------------------------------------------------------------------
// JSON-LD

/** The JSON-LD graph of an indexable Localized Page. `inLanguage` sits on the page node only; the Person id is shared. */
export function jsonLd(pageId: IndexablePageId, locale: Locale, content: DiscoveryContent = siteContent) {
  const { profile, stack, pageMeta } = content;
  const page = indexablePages.find(({ id }) => id === pageId);
  if (!page) throw new Error(`jsonLd: unknown indexable Page ${pageId}`);
  const url = canonicalUrl(page.path, locale);
  // Never jobTitle, worksFor, alumniOf, email or address (spec story 37). Initiatives are not included.
  const person = withoutUndefined({
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profile.name,
    url: absoluteUrl('/'),
    description: realIn(profile.headline, locale),
    sameAs: nonEmpty(profile.socials.flatMap(({ url: socialUrl }) => realItems([socialUrl]))),
    knowsAbout: nonEmpty(stack.flatMap(({ items }) => realItems(items))),
  });
  const website = { '@type': 'WebSite', '@id': WEBSITE_ID, url: absoluteUrl('/'), name: profile.name };
  const isProfile = page.id === 'about';
  const pageNode = withoutUndefined({
    '@type': isProfile ? 'ProfilePage' : 'WebPage',
    '@id': `${url}#page`,
    url,
    name: realIn(pageMeta[page.id].title, locale),
    description: realIn(pageMeta[page.id].description, locale),
    inLanguage: locale,
    isPartOf: { '@id': WEBSITE_ID },
    ...(isProfile ? { mainEntity: { '@id': PERSON_ID } } : { about: { '@id': PERSON_ID } }),
  });
  return { '@context': 'https://schema.org', '@graph': page.id === 'home' ? [person, website, pageNode] : [person, pageNode] };
}

// ---------------------------------------------------------------------------------------------------------------------
// llms.txt (https://llmstxt.org/): H1 name, blockquote summary, then H2 link lists.

/** Every `[text](url)` replaced by its text, found like the Prose renderer does (`[`, then `](`, then `)`). */
function linksAsText(text: string): string {
  let shown = '';
  let cursor = 0;
  for (;;) {
    const open = text.indexOf('[', cursor);
    const middle = open === -1 ? -1 : text.indexOf('](', open);
    const close = middle === -1 ? -1 : text.indexOf(')', middle + 2);
    if (close === -1) return shown + text.slice(cursor);
    shown += text.slice(cursor, open) + text.slice(open + 1, middle);
    cursor = close + 1;
  }
}

/** Prose flattened to one line of plain text: links keep their text only, so no relative or cross-Locale URL leaks out. */
function plainProse(prose: string): string {
  return linksAsText(prose)
    .replaceAll('*', '')
    .split('\n')
    .map((line) => line.trim().replace(/^- /, ''))
    .filter(Boolean)
    .join(' ');
}

const parenthesized = (values: string[]) => (values.length > 0 ? `(${values.join(', ')})` : undefined);

/** llms.txt section headings in each Locale's own words (never English on a French file); a missing Locale fails `tsc`. */
const LLMS_HEADINGS: Readonly<Record<Locale, Readonly<Record<'pages' | 'projects' | 'initiatives' | 'stack' | 'influences' | 'elsewhere', string>>>> =
  {
    en: { pages: 'Pages', projects: 'Projects', initiatives: 'Initiatives', stack: 'Stack', influences: 'Influences', elsewhere: 'Elsewhere' },
    fr: { pages: 'Pages', projects: 'Projets', initiatives: 'Initiatives', stack: 'Stack', influences: 'Influences', elsewhere: 'Ailleurs' },
  };

function item(label: string, note: (string | undefined)[] = []): string {
  const text = note.filter(Boolean).join(' ');
  return text ? `- ${label}: ${text}` : `- ${label}`;
}

/**
The llms.txt of one Locale. Links point to that Locale's Canonical URLs or to external URLs only. `pageLabels` names a
Page whose title is still a Placeholder (the nav label, a UI String). Empty sections are left out.
*/
export function llmsTxt(locale: Locale, pageLabels: Readonly<Record<IndexablePageId, string>>, content: DiscoveryContent = siteContent): string {
  const { profile, stack, projects, initiatives, influences, pageMeta } = content;
  const summary = [realIn(profile.headline, locale), realIn(profile.shortBio, locale)].filter((line) => line !== undefined);

  const heading = LLMS_HEADINGS[locale];
  const sections: [heading: string, items: string[]][] = [
    [
      heading.pages,
      indexablePages.map(({ id, path }) =>
        item(`[${realIn(pageMeta[id].title, locale) ?? pageLabels[id]}](${canonicalUrl(path, locale)})`, [realIn(pageMeta[id].description, locale)]),
      ),
    ],
    [
      heading.projects,
      present(
        projects.map((project) => {
          const name = realIn(project.name, locale);
          if (name === undefined) return;
          const url = realItems(project.links.map((link) => link.url))[0] ?? canonicalUrl('/projects', locale);
          const description = realIn(project.description, locale);
          const facts = parenthesized(realItems([project.year, ...project.tech]));
          return item(`[${name}](${url})`, [realIn(project.summary, locale), description && plainProse(description), facts]);
        }),
      ),
    ],
    [
      heading.initiatives,
      present(
        initiatives.map((initiative) => {
          const title = realIn(initiative.title, locale);
          if (title === undefined) return;
          const description = realIn(initiative.description, locale);
          const tech = parenthesized(realItems(initiative.tech ?? []));
          // "Title (tech)" when there is no description: the parenthesis belongs to the title, not to a note.
          return description === undefined ? `- ${[title, tech].filter(Boolean).join(' ')}` : item(title, [plainProse(description), tech]);
        }),
      ),
    ],
    [
      heading.stack,
      present(
        stack.map(({ label, items }) => {
          const names = realItems(items);
          if (names.length === 0) return;
          const shownLabel = realIn(label, locale);
          return shownLabel === undefined ? `- ${names.join(', ')}` : item(shownLabel, [names.join(', ')]);
        }),
      ),
    ],
    [
      heading.influences,
      present(
        influences.map(({ name, url, note }) => {
          const shownName = real(name);
          const shownUrl = real(url);
          return shownName === undefined || shownUrl === undefined ? undefined : item(`[${shownName}](${shownUrl})`, [realIn(note, locale)]);
        }),
      ),
    ],
    [
      heading.elsewhere,
      present(
        profile.socials.map(({ network, url, handle }) => {
          const shownUrl = real(url);
          if (shownUrl === undefined) return;
          const shownNetwork = real(network);
          const shownHandle = real(handle);
          const label = shownNetwork ?? shownHandle ?? shownUrl;
          return item(`[${label}](${shownUrl})`, [shownNetwork === undefined ? undefined : shownHandle]);
        }),
      ),
    ],
  ];

  const blocks = [
    `# ${profile.name}`,
    ...(summary.length > 0 ? [summary.map((line) => `> ${line}`).join('\n>\n')] : []),
    ...sections.filter(([, items]) => items.length > 0).map(([heading, items]) => `## ${heading}\n\n${items.join('\n')}`),
  ];
  return `${blocks.join('\n\n')}\n`;
}
