import assert from 'node:assert/strict';

import { placeholder } from '../../src/content/types.ts';
import { jsonLd, llmsTxt, type DiscoveryContent } from '../../src/site/discovery.ts';
import { defineCheck } from '../context.ts';
import { SITE } from '../expected.ts';

// Until the owner writes real Content, almost every field the served JSON-LD and llms.txt read is a Placeholder, so this
// concern feeds the same generators a neutral sample mixing real values and Placeholders, and asserts the exact output.
const PERSON = `${SITE}/#person`;
const WEBSITE = `${SITE}/#website`;

const SAMPLE: DiscoveryContent = {
  profile: {
    name: 'Sample Person',
    headline: { en: 'Builds sample things', fr: placeholder('fr headline') },
    shortBio: placeholder('short bio'),
    bio: placeholder('long bio'),
    socials: [
      { network: 'ExampleNet', url: 'https://social.example.com/sample', handle: placeholder('handle') },
      { network: 'OtherNet', url: placeholder('profile URL'), handle: '@other' },
      { network: placeholder('network'), url: 'https://third.example.org/s', handle: 's' },
    ],
  },
  stack: [
    { label: { en: 'Languages', fr: 'Langages' }, items: ['TypeScript', placeholder('item'), 'SQL'] },
    { label: placeholder('category'), items: ['Vite'] },
    { label: { en: 'Empty', fr: 'Vide' }, items: [placeholder('item')] },
  ],
  projects: [
    {
      id: 'sample-app',
      name: { en: 'Sample App', fr: 'Appli exemple' },
      year: '2024',
      tech: ['React', placeholder('tech')],
      links: [
        { kind: 'repo', url: placeholder('repository URL') },
        { kind: 'live', url: 'https://app.example.com/' },
      ],
      featured: true,
      summary: { en: 'A sample app.', fr: 'Une appli exemple.' },
      description: { en: 'Built with [Vite](https://vite.dev).\n\nSee the [about page](/about).', fr: placeholder('description') },
    },
    {
      id: 'unnamed',
      name: placeholder('Project name'),
      year: '2023',
      tech: ['Go'],
      links: [{ kind: 'repo', url: 'https://code.example.com/unnamed' }],
      featured: false,
      summary: { en: 'Never shown.', fr: 'Jamais affiché.' },
    },
    {
      id: 'bare',
      name: { en: 'Bare Tool', fr: 'Outil nu' },
      year: placeholder('YYYY'),
      tech: [],
      links: [],
      featured: false,
      summary: placeholder('summary'),
    },
  ],
  initiatives: [
    {
      title: { en: 'Typed content', fr: 'Contenu typé' },
      description: { en: 'Moved the **team** to typed modules:\n- one\n- two', fr: placeholder('description') },
      tech: ['TypeScript', placeholder('tech')],
      outcome: { en: 'Typed everywhere.', fr: placeholder('outcome') },
      featured: true,
    },
    {
      title: placeholder('Initiative title'),
      description: { en: 'Never shown.', fr: 'Jamais affiché.' },
      outcome: placeholder('outcome'),
      featured: false,
    },
  ],
  influences: [
    { name: 'A Book', url: 'https://books.example.com/a', note: { en: 'Shaped how I test.', fr: 'A façonné mes tests.' } },
    { name: 'No Link', url: placeholder('link URL'), note: { en: 'Never shown.', fr: 'Jamais affiché.' } },
    { name: placeholder('blog or site'), url: 'https://blog.example.com/', note: placeholder('note') },
  ],
  pageMeta: {
    home: { title: { en: 'Sample home', fr: 'Accueil exemple' }, description: placeholder('Home description') },
    projects: { title: placeholder('Projects title'), description: { en: 'Every project.', fr: 'Tous les projets.' } },
    about: { title: placeholder('About title'), description: placeholder('About description') },
  },
};

const LABELS = {
  en: { home: 'Home', projects: 'Projects', about: 'About' },
  fr: { home: 'Accueil', projects: 'Projets', about: 'À propos' },
};

const LLMS_EN = `# Sample Person

> Builds sample things

## Pages

- [Sample home](${SITE}/)
- [Projects](${SITE}/projects): Every project.
- [About](${SITE}/about)

## Projects

- [Sample App](https://app.example.com/): A sample app. Built with Vite. See the about page. (2024, React)
- [Bare Tool](${SITE}/projects)

## Initiatives

- Typed content: Moved the team to typed modules: one two (TypeScript)

## Stack

- Languages: TypeScript, SQL
- Vite

## Influences

- [A Book](https://books.example.com/a): Shaped how I test.

## Elsewhere

- [ExampleNet](https://social.example.com/sample)
- [s](https://third.example.org/s)
`;

const LLMS_FR = `# Sample Person

## Pages

- [Accueil exemple](${SITE}/fr)
- [Projets](${SITE}/fr/projects): Tous les projets.
- [À propos](${SITE}/fr/about)

## Projets

- [Appli exemple](https://app.example.com/): Une appli exemple. (2024, React)
- [Outil nu](${SITE}/fr/projects)

## Initiatives

- Contenu typé (TypeScript)

## Stack

- Langages: TypeScript, SQL
- Vite

## Influences

- [A Book](https://books.example.com/a): A façonné mes tests.

## Ailleurs

- [ExampleNet](https://social.example.com/sample)
- [s](https://third.example.org/s)
`;

const PERSON_NODE = {
  '@type': 'Person',
  '@id': PERSON,
  name: 'Sample Person',
  url: `${SITE}/`,
  sameAs: ['https://social.example.com/sample', 'https://third.example.org/s'],
  knowsAbout: ['TypeScript', 'SQL', 'Vite'],
};

export default defineCheck('ai-discovery-sample', ({ test }) => {
  test('llms.txt (en) keeps real values and leaves out every Placeholder field and entry', () => {
    assert.equal(llmsTxt('en', LABELS.en, SAMPLE), LLMS_EN);
  });

  test('llms.txt (fr) keeps real values and leaves out every Placeholder field and entry', () => {
    assert.equal(llmsTxt('fr', LABELS.fr, SAMPLE), LLMS_FR);
  });

  test('JSON-LD on About (en): ProfilePage → Person with real description, sameAs and knowsAbout only', () => {
    assert.deepEqual(jsonLd('about', 'en', SAMPLE), {
      '@context': 'https://schema.org',
      '@graph': [
        { ...PERSON_NODE, description: 'Builds sample things' },
        {
          '@type': 'ProfilePage',
          '@id': `${SITE}/about#page`,
          url: `${SITE}/about`,
          inLanguage: 'en',
          isPartOf: { '@id': WEBSITE },
          mainEntity: { '@id': PERSON },
        },
      ],
    });
  });

  test('JSON-LD on Home (fr): WebSite, WebPage in fr, Person without its Placeholder description', () => {
    assert.deepEqual(jsonLd('home', 'fr', SAMPLE), {
      '@context': 'https://schema.org',
      '@graph': [
        PERSON_NODE,
        { '@type': 'WebSite', '@id': WEBSITE, url: `${SITE}/`, name: 'Sample Person' },
        {
          '@type': 'WebPage',
          '@id': `${SITE}/fr#page`,
          url: `${SITE}/fr`,
          name: 'Accueil exemple',
          inLanguage: 'fr',
          isPartOf: { '@id': WEBSITE },
          about: { '@id': PERSON },
        },
      ],
    });
  });

  test('JSON-LD on Projects (en): empty sameAs and knowsAbout are left out, not emitted as []', () => {
    const content: DiscoveryContent = {
      ...SAMPLE,
      profile: { ...SAMPLE.profile, socials: [{ network: 'OtherNet', url: placeholder('profile URL'), handle: '@other' }] },
      stack: [{ label: { en: 'Empty', fr: 'Vide' }, items: [placeholder('item')] }],
    };
    assert.deepEqual(jsonLd('projects', 'en', content), {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Person', '@id': PERSON, name: 'Sample Person', url: `${SITE}/`, description: 'Builds sample things' },
        {
          '@type': 'WebPage',
          '@id': `${SITE}/projects#page`,
          url: `${SITE}/projects`,
          description: 'Every project.',
          inLanguage: 'en',
          isPartOf: { '@id': WEBSITE },
          about: { '@id': PERSON },
        },
      ],
    });
  });
});
