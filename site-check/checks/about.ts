import assert from 'node:assert/strict';

import type { HTMLElement } from 'node-html-parser';

import { influenceDomain, influences, type Influence } from '../../src/content/influences.ts';
import { initiatives, type Initiative } from '../../src/content/initiatives.ts';
import { profile } from '../../src/content/profile.ts';
import { stack } from '../../src/content/stack.ts';
import { isPlaceholder, localize, type Locale, type Placeholder } from '../../src/content/types.ts';
import { defineCheck } from '../context.ts';

// Markup hooks (stable attributes, not visual classes), inside <main>, in this order:
//   <section data-about-section="bio">            the long bio (Prose)
//   <section data-about-section="initiatives">    <li data-initiative> [data-initiative-title] [data-initiative-description] [data-initiative-tech]
//   <section data-about-section="stack">          <li data-stack-category> [data-stack-label] [data-stack-item]
//   <section data-about-section="influences">     <li data-influence> [data-influence-name] [data-influence-domain] [data-influence-note]
// A Placeholder renders as an element with `data-placeholder` whose text is its hint.

const SECTIONS = ['bio', 'initiatives', 'stack', 'influences'];

// Typed as the module interfaces, so optional fields stay optional whatever the current seeds hold.
const allInitiatives: readonly Initiative[] = initiatives;
const allInfluences: readonly Influence[] = influences;

function shownText(value: string | Placeholder): string {
  return isPlaceholder(value) ? value.hint : value;
}

function one(root: HTMLElement, selector: string, where: string): HTMLElement {
  const found = root.querySelectorAll(selector);
  assert.equal(found.length, 1, `exactly one ${selector} in ${where}`);
  const [first] = found;
  assert.ok(first);
  return first;
}

function isMarked(element: HTMLElement): boolean {
  // eslint-disable-next-line unicorn/dom-node-dataset -- node-html-parser has no typed dataset
  return element.getAttribute('data-placeholder') !== undefined || element.querySelector('[data-placeholder]') !== null;
}

function assertShows(element: HTMLElement, value: string | Placeholder, what: string): void {
  assert.equal(element.text.trim(), shownText(value), what);
  assert.equal(isMarked(element), isPlaceholder(value), `${what}: data-placeholder only on a Placeholder`);
}

function entries(section: HTMLElement, selector: string, expected: number, where: string): HTMLElement[] {
  const found = section.querySelectorAll(selector);
  assert.equal(found.length, expected, `${selector} count in ${where}`);
  return found;
}

/** Wording that would turn the profile into a career record (spec: a profile, not a CV), in English and French. */
// Each entry is one word or phrase (a small regex), matched as a whole word: JS `\b` ignores accented letters.
const CAREER_WORDS = Object.values({
  cv: ['cv', 'curriculum', 'r[eé]sum[eé]s?'],
  employer: ['employers?', 'employeurs?', 'employed', 'employ[eé]e?s? chez', 'worked at', 'work at', 'travaill[eé] chez'],
  role: ['roles?', 'r[oô]les?', 'job titles?', 'intitul[eé] de poste', 'postes? occup[eé]s?', 'job history', 'work history', 'career', 'carri[eè]re'],
  education: ['[eé]ducation', 'formation', 'diplomas?', 'dipl[oô]m[eé]{1,2}s?', 'degrees?', 'universit(y|[eé])', 'alumn(i|us)'],
  dates: [String.raw`since (19|20)\d{2}`, String.raw`depuis (19|20)\d{2}`],
}).flat();
const CAREER_WORDING: readonly RegExp[] = [
  ...CAREER_WORDS.map((word) => new RegExp(String.raw`(?<!\p{L})(${word})(?!\p{L})`, 'iu')),
  /(?<!\d)(19|20)\d{2}\s*[-–—]\s*((19|20)\d{2}|present|now|today|aujourd['’]hui|pr[eé]sent)(?!\p{L})/iu,
];

function careerWording(text: string): string | undefined {
  for (const pattern of CAREER_WORDING) {
    const match = pattern.exec(text);
    if (match) return match[0];
  }
  return undefined;
}

export default defineCheck('about', ({ site, localizedPages, test }) => {
  // Literal anchors: the displayed domain is derived from the URL, never typed.
  test('an Influence domain is the URL host without www', () => {
    assert.equal(influenceDomain('https://www.example.com/a/b?c=d#e'), 'example.com');
    assert.equal(influenceDomain('https://blog.example.org/'), 'blog.example.org');
    assert.equal(influenceDomain('https://example.net:8443/talk'), 'example.net');
    assert.ok(isPlaceholder(influenceDomain({ kind: 'placeholder', hint: 'link URL' })), 'a Placeholder URL has a Placeholder domain');
  });

  test('the career-wording detector flags CV wording and passes neutral text', () => {
    for (const sample of [
      'my CV',
      'Mon résumé.',
      'Employer: X',
      'son rôle',
      'Education',
      'diplômé',
      '2019–2023',
      '2015 - present',
      'since 2019',
      'worked at X',
    ]) {
      assert.ok(careerWording(sample) !== undefined, `flags "${sample}"`);
    }
    for (const sample of ['A team changed how it builds software.', 'Stack: TypeScript, React', 'Influences', 'controlled', 'scrolling', 'in 2021']) {
      assert.equal(careerWording(sample), undefined, `passes "${sample}"`);
    }
  });

  for (const { page, locale, path } of localizedPages) {
    if (page.id !== 'about') continue;
    const contentLocale = locale as Locale;
    const pageHtml = async () => {
      const response = await site.get(path);
      return response.html();
    };

    test(`${path} shows bio, Initiatives, stack and Influences, in that order`, async () => {
      const main = one(await pageHtml(), 'main', path);
      const order = main.querySelectorAll('[data-about-section]').map((section) => section.getAttribute('data-about-section'));
      assert.deepEqual(order, SECTIONS, `sections on ${path}`);
    });

    test(`${path} bio is the long bio from Content`, async () => {
      const main = one(await pageHtml(), 'main', path);
      const bio = localize(profile.bio, contentLocale);
      const body = one(one(main, '[data-about-section="bio"]', path), '[data-profile="bio"]', path);
      if (isPlaceholder(bio)) assertShows(body, bio, `bio on ${path}`);
      else assert.ok(body.text.trim().length > 0 && !isMarked(body), `bio on ${path}`);
    });

    test(`${path} lists every Initiative from Content, in file order`, async () => {
      const main = one(await pageHtml(), 'main', path);
      const section = one(main, '[data-about-section="initiatives"]', path);
      const found = entries(section, '[data-initiative]', initiatives.length, path);
      for (const [index, initiative] of allInitiatives.entries()) {
        const entry = found[index];
        const where = `Initiative ${index} on ${path}`;
        assert.ok(entry, where);
        assertShows(one(entry, '[data-initiative-title]', where), localize(initiative.title, contentLocale), `${where} title`);
        const description = localize(initiative.description, contentLocale);
        const body = one(entry, '[data-initiative-description]', where);
        if (isPlaceholder(description)) assertShows(body, description, `${where} description`);
        else assert.ok(body.text.trim().length > 0, `${where} description`);
        const tech = entry.querySelectorAll('[data-initiative-tech]');
        const techList = initiative.tech ?? [];
        assert.equal(tech.length, techList.length, `${where} tech count`);
        for (const [techIndex, item] of techList.entries()) {
          const element = tech[techIndex];
          assert.ok(element, `${where} tech ${techIndex}`);
          assertShows(element, item, `${where} tech ${techIndex}`);
        }
      }
    });

    test(`${path} shows the stack grid from Content, in file order`, async () => {
      const main = one(await pageHtml(), 'main', path);
      const section = one(main, '[data-about-section="stack"]', path);
      const found = entries(section, '[data-stack-category]', stack.length, path);
      for (const [index, category] of stack.entries()) {
        const entry = found[index];
        const where = `stack category ${index} on ${path}`;
        assert.ok(entry, where);
        assertShows(one(entry, '[data-stack-label]', where), localize(category.label, contentLocale), `${where} label`);
        const items = entries(entry, '[data-stack-item]', category.items.length, where);
        for (const [itemIndex, item] of category.items.entries()) {
          const element = items[itemIndex];
          assert.ok(element, `${where} item ${itemIndex}`);
          assertShows(element, item, `${where} item ${itemIndex}`);
        }
      }
    });

    test(`${path} lists every Influence with the domain of its URL`, async () => {
      const main = one(await pageHtml(), 'main', path);
      const section = one(main, '[data-about-section="influences"]', path);
      const found = entries(section, '[data-influence]', influences.length, path);
      for (const [index, influence] of allInfluences.entries()) {
        const entry = found[index];
        const where = `Influence ${index} on ${path}`;
        assert.ok(entry, where);
        const name = one(entry, '[data-influence-name]', where);
        assertShows(name, influence.name, `${where} name`);
        const links = entry.querySelectorAll('a');
        if (isPlaceholder(influence.url)) assert.equal(links.length, 0, `${where}: no link to a Placeholder URL`);
        else {
          assert.equal(links.length, 1, `${where}: one link`);
          assert.equal(links[0]?.getAttribute('href'), influence.url, `${where} href`);
        }
        assertShows(one(entry, '[data-influence-domain]', where), influenceDomain(influence.url), `${where} domain`);
        const notes = entry.querySelectorAll('[data-influence-note]');
        if (influence.note === undefined) assert.equal(notes.length, 0, `${where}: no note`);
        else {
          const [note] = notes;
          assert.ok(note && notes.length === 1, `${where}: one note`);
          assertShows(note, localize(influence.note, contentLocale), `${where} note`);
        }
      }
    });

    test(`${path} has no employer, role, date range, education, CV or résumé wording`, async () => {
      const html = await pageHtml();
      const description = html.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
      const text = [one(html, 'main', path).text, html.querySelector('title')?.text ?? '', description].join('\n');
      const found = careerWording(text);
      assert.equal(found, undefined, `career wording on ${path}: "${found ?? ''}"`);
    });
  }
});
