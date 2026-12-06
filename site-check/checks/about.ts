import assert from 'node:assert/strict';

import type { HTMLElement } from 'node-html-parser';

import { influenceDomain, influences, type Influence } from '../../src/content/influences.ts';
import { initiatives, type Initiative } from '../../src/content/initiatives.ts';
import { profile } from '../../src/content/profile.ts';
import { stack } from '../../src/content/stack.ts';
import { isPlaceholder, localize } from '../../src/content/types.ts';
import type { Locale } from '../../src/site/locales.ts';
import { assertShows, exactlyOne, isMarked } from '../assertions.ts';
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

function entries(section: HTMLElement, selector: string, expected: number, where: string): HTMLElement[] {
  const found = section.querySelectorAll(selector);
  assert.equal(found.length, expected, `${selector} count in ${where}`);
  return found;
}

/**
Wording that would turn the profile into a career record (spec: a profile, not a CV). Kept narrow on purpose: words such
as "role", "career", "education" or French "formation" have everyday meanings, and French "résumé" means a summary.
*/
// Each entry is one word or phrase (a small regex), matched as a whole word: JS `\b` ignores accented letters.
const CAREER_WORDS = Object.values({
  cv: ['cv', 'curriculum vit(ae|æ)'],
  employer: ['worked at', 'employ[eé]e?s? chez', 'travaill[eé]e?s? chez', 'job titles?', 'intitul[eé]s? de poste'],
}).flat();
/** English only: "résumé" / "resume" as a document (accented, or after a word that makes it a noun). */
const ENGLISH_RESUME = ['r(ésum[eé]|esumé)s?', String.raw`(my|a|the|your|full|download|view|updated)\s+resumes?`];
const word = (pattern: string) => new RegExp(String.raw`(?<!\p{L})(${pattern})(?!\p{L})`, 'iu');
const YEAR_RANGE = /(?<!\d)(19|20)\d{2}\s*[-–—]\s*((19|20)\d{2}|present|now|today|aujourd['’]hui|pr[eé]sent)(?!\p{L})/iu;
const CAREER_WORDING: Readonly<Record<Locale, readonly RegExp[]>> = {
  en: [...[...CAREER_WORDS, ...ENGLISH_RESUME].map((pattern) => word(pattern)), YEAR_RANGE],
  fr: [...CAREER_WORDS.map((pattern) => word(pattern)), YEAR_RANGE],
};

function careerWording(text: string, locale: Locale): string | undefined {
  const patterns = CAREER_WORDING[locale];
  for (const pattern of patterns) {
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
    const flagged: readonly (readonly [Locale, string])[] = [
      ['en', 'my CV'],
      ['fr', 'mon CV'],
      ['en', 'curriculum vitae'],
      ['fr', 'Curriculum vitæ'],
      ['en', 'Download my résumé'],
      ['en', 'my resume (PDF)'],
      ['en', 'Resumé'],
      ['en', 'worked at X'],
      ['fr', 'employée chez X'],
      ['fr', 'travaillé chez X'],
      ['en', 'Job title: X'],
      ['fr', 'intitulé de poste'],
      ['en', '2019–2023'],
      ['en', '2015 - present'],
      ['fr', '2015 - aujourd’hui'],
    ];
    for (const [locale, sample] of flagged) assert.ok(careerWording(sample, locale) !== undefined, `flags "${sample}" (${locale})`);
    const passed: readonly (readonly [Locale, string])[] = [
      ['en', 'A team changed how it builds software.'],
      ['en', 'Stack: TypeScript, React'],
      ['en', 'Influences'],
      ['en', 'controlled'],
      ['en', 'scrolling'],
      ['en', 'in 2021'],
      ['en', 'my role in the team'],
      ['en', 'a career-long interest'],
      ['en', 'Education matters'],
      ['en', 'degrees of freedom'],
      ['en', 'resume work after a break'],
      ['fr', 'Un résumé du projet.'],
      ['fr', 'son rôle'],
      ['fr', 'une formation interne'],
      ['fr', 'Contenu typé'],
    ];
    for (const [locale, sample] of passed) assert.equal(careerWording(sample, locale), undefined, `passes "${sample}" (${locale})`);
  });

  for (const { page, locale, path } of localizedPages) {
    if (page.id !== 'about') continue;
    const pageHtml = async () => {
      const response = await site.get(path);
      return response.html();
    };

    test(`${path} shows bio, Initiatives, stack and Influences, in that order`, async () => {
      const main = exactlyOne(await pageHtml(), 'main', path);
      const order = main.querySelectorAll('[data-about-section]').map((section) => section.getAttribute('data-about-section'));
      assert.deepEqual(order, SECTIONS, `sections on ${path}`);
    });

    test(`${path} bio is the long bio from Content`, async () => {
      const main = exactlyOne(await pageHtml(), 'main', path);
      const bio = localize(profile.bio, locale);
      const body = exactlyOne(exactlyOne(main, '[data-about-section="bio"]', path), '[data-profile="bio"]', path);
      if (isPlaceholder(bio)) assertShows(body, bio, `bio on ${path}`);
      else assert.ok(body.text.trim().length > 0 && !isMarked(body), `bio on ${path}`);
    });

    test(`${path} lists every Initiative from Content, in file order`, async () => {
      const main = exactlyOne(await pageHtml(), 'main', path);
      const section = exactlyOne(main, '[data-about-section="initiatives"]', path);
      const found = entries(section, '[data-initiative]', initiatives.length, path);
      for (const [index, initiative] of allInitiatives.entries()) {
        const entry = found[index];
        const where = `Initiative ${index} on ${path}`;
        assert.ok(entry, where);
        assertShows(exactlyOne(entry, '[data-initiative-title]', where), localize(initiative.title, locale), `${where} title`);
        const description = localize(initiative.description, locale);
        const body = exactlyOne(entry, '[data-initiative-description]', where);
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
      const main = exactlyOne(await pageHtml(), 'main', path);
      const section = exactlyOne(main, '[data-about-section="stack"]', path);
      const found = entries(section, '[data-stack-category]', stack.length, path);
      for (const [index, category] of stack.entries()) {
        const entry = found[index];
        const where = `stack category ${index} on ${path}`;
        assert.ok(entry, where);
        assertShows(exactlyOne(entry, '[data-stack-label]', where), localize(category.label, locale), `${where} label`);
        const items = entries(entry, '[data-stack-item]', category.items.length, where);
        for (const [itemIndex, item] of category.items.entries()) {
          const element = items[itemIndex];
          assert.ok(element, `${where} item ${itemIndex}`);
          assertShows(element, item, `${where} item ${itemIndex}`);
        }
      }
    });

    test(`${path} lists every Influence with the domain of its URL`, async () => {
      const main = exactlyOne(await pageHtml(), 'main', path);
      const section = exactlyOne(main, '[data-about-section="influences"]', path);
      const found = entries(section, '[data-influence]', influences.length, path);
      for (const [index, influence] of allInfluences.entries()) {
        const entry = found[index];
        const where = `Influence ${index} on ${path}`;
        assert.ok(entry, where);
        const name = exactlyOne(entry, '[data-influence-name]', where);
        assertShows(name, influence.name, `${where} name`);
        const links = entry.querySelectorAll('a');
        const domain = exactlyOne(entry, '[data-influence-domain]', where);
        if (isPlaceholder(influence.url)) assert.equal(links.length, 0, `${where}: no link to a Placeholder URL`);
        else {
          // The name and the domain both link to the URL; the domain's link is a mouse target only.
          assert.deepEqual(
            links.map((link) => link.getAttribute('href')),
            [influence.url, influence.url],
            `${where}: name and domain link to the URL`,
          );
          const domainLink = exactlyOne(domain, 'a', `${where} domain`);
          assert.equal(domainLink.getAttribute('aria-hidden'), 'true', `${where} domain link: aria-hidden`);
          assert.equal(domainLink.getAttribute('tabindex'), '-1', `${where} domain link: out of the tab order`);
        }
        assertShows(domain, influenceDomain(influence.url), `${where} domain`);
        const notes = entry.querySelectorAll('[data-influence-note]');
        if (influence.note === undefined) assert.equal(notes.length, 0, `${where}: no note`);
        else {
          const [note] = notes;
          assert.ok(note && notes.length === 1, `${where}: one note`);
          assertShows(note, localize(influence.note, locale), `${where} note`);
        }
      }
    });

    test(`${path} has no CV, résumé, employer, job-title or year-range wording`, async () => {
      const html = await pageHtml();
      const description = html.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
      const text = [exactlyOne(html, 'main', path).text, html.querySelector('title')?.text ?? '', description].join('\n');
      const found = careerWording(text, locale);
      assert.equal(found, undefined, `career wording on ${path}: "${found ?? ''}"`);
    });
  }
});
