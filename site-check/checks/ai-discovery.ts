import assert from 'node:assert/strict';

import { influences } from '../../src/content/influences.ts';
import { initiatives } from '../../src/content/initiatives.ts';
import { pageMeta } from '../../src/content/pages.ts';
import { profile } from '../../src/content/profile.ts';
import { projects } from '../../src/content/projects.ts';
import { stack } from '../../src/content/stack.ts';
import { isPlaceholder } from '../../src/content/types.ts';
import { defineCheck } from '../context.ts';
import { SITE } from '../expected.ts';

// JSON-LD and llms.txt as AI systems read them (spec "SEO and GEO"). Expected URLs and ids are written out by hand.
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;
const FORBIDDEN_PERSON_KEYS = ['jobTitle', 'worksFor', 'alumniOf', 'email', 'address'];

const CANONICALS: Readonly<Record<string, readonly string[]>> = {
  en: [`${SITE}/`, `${SITE}/projects`, `${SITE}/about`],
  fr: [`${SITE}/fr`, `${SITE}/fr/projects`, `${SITE}/fr/about`],
};

const PAGES: readonly { path: string; locale: string; canonical: string; type: string }[] = [
  { path: '/', locale: 'en', canonical: `${SITE}/`, type: 'WebPage' },
  { path: '/fr', locale: 'fr', canonical: `${SITE}/fr`, type: 'WebPage' },
  { path: '/projects', locale: 'en', canonical: `${SITE}/projects`, type: 'WebPage' },
  { path: '/fr/projects', locale: 'fr', canonical: `${SITE}/fr/projects`, type: 'WebPage' },
  { path: '/about', locale: 'en', canonical: `${SITE}/about`, type: 'ProfilePage' },
  { path: '/fr/about', locale: 'fr', canonical: `${SITE}/fr/about`, type: 'ProfilePage' },
];

// Section headings in each Locale's own words (spec story 23: never fall back to English).
const LLMS: readonly { path: string; locale: string; sections: readonly string[] }[] = [
  { path: '/llms.txt', locale: 'en', sections: ['Pages', 'Projects', 'Initiatives', 'Stack', 'Influences', 'Elsewhere'] },
  { path: '/fr/llms.txt', locale: 'fr', sections: ['Pages', 'Projets', 'Initiatives', 'Stack', 'Influences', 'Ailleurs'] },
];

type JsonNode = Record<string, unknown>;

/** Every Placeholder hint and every real string in the Content, found by walking the modules. */
function walkContent(): { hints: Set<string>; real: string[] } {
  const hints = new Set<string>();
  const real: string[] = [];
  const visit = (value: unknown): void => {
    if (isPlaceholder(value)) hints.add(value.hint);
    else if (typeof value === 'string') real.push(value);
    else if (Array.isArray(value)) for (const item of value) visit(item);
    else if (typeof value === 'object' && value !== null) for (const item of Object.values(value)) visit(item);
  };
  visit([profile, stack, initiatives, influences, projects, pageMeta]);
  return { hints, real };
}

/**
Hints that must never appear in a machine-readable output: matched case-sensitively as whole words, skipping any hint
that is also part of real Content (an owner's own words may legitimately contain a short hint such as "tech").
*/
function forbiddenHints(): RegExp[] {
  const { hints, real } = walkContent();
  return [...hints]
    .filter((hint) => real.every((text) => !text.includes(hint)))
    .map((hint) => {
      const escaped = hint.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
      return new RegExp(String.raw`(?<![\w-])${escaped}(?![\w-])`);
    });
}

function assertNoPlaceholderText(text: string, where: string): void {
  assert.ok(!text.toLowerCase().includes('[placeholder]'), `[placeholder] in ${where}`);
  for (const hint of forbiddenHints()) assert.ok(!hint.test(text), `Placeholder hint ${hint.source} in ${where}`);
}

/** Every object in a JSON value, at any depth. */
function nodes(value: unknown): JsonNode[] {
  if (Array.isArray(value)) return value.flatMap((item) => nodes(item));
  if (typeof value !== 'object' || value === null) return [];
  return [value as JsonNode, ...Object.values(value).flatMap((item) => nodes(item))];
}

const hasType = (node: JsonNode, type: string) => node['@type'] === type || (Array.isArray(node['@type']) && node['@type'].includes(type));

export default defineCheck('ai-discovery', ({ site, test }) => {
  /** Raw text of every JSON-LD block on a Page (never entity-decoded: crawlers read script content verbatim). */
  async function jsonLdBlocks(path: string): Promise<string[]> {
    const response = await site.get(path);
    return response
      .html()
      .querySelectorAll('script[type="application/ld+json"]')
      .map((script) => script.rawText);
  }

  async function graphOf(path: string): Promise<JsonNode[]> {
    const blocks = await jsonLdBlocks(path);
    assert.ok(blocks.length > 0, `no JSON-LD on ${path}`);
    return blocks.flatMap((block) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(block);
      } catch (error) {
        assert.fail(`JSON-LD on ${path} does not parse: ${String(error)}`);
      }
      return nodes(parsed);
    });
  }

  for (const { path, locale, canonical, type } of PAGES) {
    test(`${path} JSON-LD parses, has a ${type} page node in "${locale}" and the shared Person`, async () => {
      const graph = await graphOf(path);
      const pageNode = graph.find((node) => node.url === canonical && node['@type'] !== 'WebSite' && node['@type'] !== 'Person');
      assert.ok(pageNode, `no page node with url ${canonical} on ${path}`);
      assert.ok(hasType(pageNode, type), `page node on ${path} is ${JSON.stringify(pageNode['@type'])}, expected ${type}`);
      assert.equal(pageNode.inLanguage, locale, `inLanguage of the page node on ${path}`);
      const persons = graph.filter((node) => hasType(node, 'Person'));
      assert.ok(persons.length > 0, `no Person on ${path}`);
      for (const person of persons) {
        assert.equal(person['@id'], PERSON_ID, `Person @id on ${path}`);
        assert.equal(person.inLanguage, undefined, `Person carries inLanguage on ${path}`);
        for (const key of FORBIDDEN_PERSON_KEYS) assert.ok(!Object.hasOwn(person, key), `Person has ${key} on ${path}`);
      }
      for (const node of graph) assert.equal(node.inLanguage ?? locale, locale, `a node on ${path} has inLanguage ${String(node.inLanguage)}`);
      if (type === 'ProfilePage') {
        const mainEntity = pageNode.mainEntity as JsonNode | undefined;
        assert.equal(mainEntity?.['@id'], PERSON_ID, `ProfilePage mainEntity on ${path}`);
      }
      const website = graph.find((node) => hasType(node, 'WebSite') && node.url !== undefined);
      if (path === '/' || path === '/fr') {
        assert.ok(website, `no WebSite on ${path}`);
        assert.equal(website['@id'], WEBSITE_ID, `WebSite @id on ${path}`);
        assert.equal(website.url, `${SITE}/`, `WebSite url on ${path}`);
        assert.equal(website.name, profile.name, `WebSite name on ${path}`);
      } else assert.equal(website, undefined, `WebSite node on ${path}: it belongs on Home only`);
    });

    test(`${path} JSON-LD Person has knowsAbout from the stack and sameAs from real socials only`, async () => {
      const graph = await graphOf(path);
      const person = graph.find((node) => hasType(node, 'Person'));
      assert.ok(person, `no Person on ${path}`);
      assert.equal(person.name, profile.name, `Person name on ${path}`);
      const stackItems: unknown[] = stack.flatMap(({ items }) => items).filter((item) => !isPlaceholder(item));
      const socialUrls: unknown[] = profile.socials.map(({ url }) => url).filter((url) => !isPlaceholder(url));
      assert.deepEqual(person.knowsAbout, stackItems.length > 0 ? stackItems : undefined, `knowsAbout on ${path}`);
      assert.deepEqual(person.sameAs, socialUrls.length > 0 ? socialUrls : undefined, `sameAs on ${path}`);
    });

    test(`${path} JSON-LD carries no Placeholder text`, async () => {
      const blocks = await jsonLdBlocks(path);
      for (const block of blocks) assertNoPlaceholderText(block, `JSON-LD on ${path}`);
    });
  }

  for (const path of ['/nope', '/fr/nope']) {
    test(`${path} (Not Found) has no JSON-LD`, async () => {
      assert.deepEqual(await jsonLdBlocks(path), [], `JSON-LD on ${path}`);
    });
  }

  for (const { path, locale, sections } of LLMS) {
    test(`${path} follows the llms.txt structure and links only to "${locale}" Canonical URLs on the Site`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, 200, `status of ${path}`);
      assert.match(response.headers.get('content-type') ?? '', /^text\/plain/, `content type of ${path}`);
      const lines = response.body.replaceAll('\r\n', '\n').split('\n');
      assert.equal(lines[0], `# ${profile.name}`, `first line of ${path}`);
      assert.equal(lines.filter((line) => line.startsWith('# ')).length, 1, `exactly one H1 in ${path}`);
      // An optional blockquote summary sits right after the H1; everything else is in H2 sections.
      let index = 1;
      while (lines[index] === '') index += 1;
      while (lines[index]?.startsWith('>')) index += 1;
      const rest = lines.slice(index).filter(Boolean);
      assert.ok(rest[0]?.startsWith('## '), `${path}: content after the summary must start with an H2, got ${JSON.stringify(rest[0])}`);
      assert.ok(
        rest.every((line) => line.startsWith('## ') || line.startsWith('- ')),
        `${path}: only H2 headings and list items after the summary`,
      );
      const headings = rest.filter((line) => line.startsWith('## ')).map((line) => line.slice(3));
      assert.equal(headings[0], sections[0], `${path}: the first section is ${String(sections[0])}`);
      assert.deepEqual(
        headings,
        sections.filter((heading) => headings.includes(heading)),
        `${path}: "${locale}" section headings, in spec order`,
      );

      const links = [...response.body.matchAll(/\]\(([^)\s]*)\)/g)].map(([, href = '']) => href);
      // A link that resolves onto the Site (relative ones included) must be written as an own-Locale Canonical URL.
      for (const href of links) {
        if (new URL(href, `${SITE}/`).origin !== SITE) continue;
        assert.ok(CANONICALS[locale]?.includes(href), `${path} links to ${href}, not a "${locale}" Canonical URL`);
      }
      const nextSection = rest.findIndex((line, i) => i > 0 && line.startsWith('## '));
      const pageLines = nextSection === -1 ? rest.slice(1) : rest.slice(1, nextSection);
      assert.deepEqual(
        pageLines.map((line) => /\]\(([^)]*)\)/.exec(line)?.[1]),
        CANONICALS[locale],
        `${path}: Pages lists every Canonical URL of its Locale, in registry order`,
      );
    });

    test(`${path} carries no Placeholder text`, async () => {
      const { body } = await site.get(path);
      assertNoPlaceholderText(body, path);
    });
  }

  for (const path of ['/llms-full.txt', '/fr/llms-full.txt']) {
    test(`${path} is not emitted`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, 404, `status of ${path}`);
    });
  }
});
