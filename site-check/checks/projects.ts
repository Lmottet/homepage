import assert from 'node:assert/strict';

import type { HTMLElement } from 'node-html-parser';

import en from '../../messages/en.json' with { type: 'json' };
import fr from '../../messages/fr.json' with { type: 'json' };
import { projects, type Project } from '../../src/content/projects.ts';
import { isPlaceholder, localize, type Locale, type Placeholder } from '../../src/content/types.ts';
import { defineCheck, type SiteClient } from '../context.ts';

// Markup hooks (stable attributes, not visual classes):
//   Projects Page: <main> … <ul data-projects><li data-project="<id>">…</li></ul>
//   Home:          <main> … <ul data-featured-projects><li data-project="<id>">…</li></ul>
//   in an entry:   [data-project-field="name"|"year"|"summary"], [data-project-tech] li, [data-project-link="<kind>"]
// A Placeholder renders as an element with `data-placeholder` whose text is its hint; a Placeholder link URL renders no <a>.
const MESSAGES: Record<string, Record<string, string>> = { en, fr };

function shownText(value: string | Placeholder): string {
  return isPlaceholder(value) ? value.hint : value;
}

function isMarked(element: HTMLElement): boolean {
  // eslint-disable-next-line unicorn/dom-node-dataset -- node-html-parser has no typed dataset
  return element.getAttribute('data-placeholder') !== undefined || element.querySelector('[data-placeholder]') !== null;
}

function one(root: HTMLElement, selector: string, where: string): HTMLElement {
  const found = root.querySelectorAll(selector);
  assert.equal(found.length, 1, `exactly one ${selector} in ${where}`);
  const [first] = found;
  assert.ok(first);
  return first;
}

function assertShows(element: HTMLElement, value: string | Placeholder, what: string): void {
  assert.equal(element.text.trim(), shownText(value), what);
  assert.equal(isMarked(element), isPlaceholder(value), `${what}: data-placeholder only on a Placeholder`);
}

function assertEntries(list: HTMLElement, expected: readonly Project[], locale: Locale, path: string): void {
  const entries = list.querySelectorAll('[data-project]');
  assert.deepEqual(
    entries.map((entry) => entry.getAttribute('data-project')),
    expected.map((project) => project.id),
    `Project entries on ${path}, in file order`,
  );
  const messages = MESSAGES[locale];
  assert.ok(messages, `UI Strings for ${locale}`);
  for (const [index, project] of expected.entries()) {
    const entry = entries[index];
    assert.ok(entry);
    const where = `${project.id} on ${path}`;
    assertShows(one(entry, '[data-project-field="name"]', where), project.name, `name of ${where}`);
    assertShows(one(entry, '[data-project-field="year"]', where), project.year, `year of ${where}`);
    assertShows(one(entry, '[data-project-field="summary"]', where), localize(project.summary, locale), `summary of ${where}`);
    const tech = one(entry, '[data-project-tech]', where).querySelectorAll('li');
    assert.deepEqual(
      tech.map((item) => item.text.trim()),
      project.tech.map((name) => shownText(name)),
      `tech of ${where}`,
    );
    const links = entry.querySelectorAll('[data-project-link]');
    assert.deepEqual(
      links.map((link) => link.getAttribute('data-project-link')),
      project.links.map((link) => link.kind),
      `link kinds of ${where}`,
    );
    for (const [linkIndex, link] of project.links.entries()) {
      const element = links[linkIndex];
      assert.ok(element);
      const label = messages[`project_link_${link.kind}`];
      assert.ok(label, `UI String project_link_${link.kind} in ${locale}`);
      assert.ok(element.text.includes(label), `${link.kind} link of ${where} is labelled "${label}"`);
      const anchors = element.tagName === 'A' ? [element] : element.querySelectorAll('a');
      if (isPlaceholder(link.url)) {
        assert.equal(anchors.length, 0, `${link.kind} link of ${where}: no <a> for a Placeholder URL`);
        assert.ok(isMarked(element), `${link.kind} link of ${where}: shown as Placeholder text`);
      } else {
        assert.equal(anchors.length, 1, `${link.kind} link of ${where}: one <a>`);
        assert.equal(anchors[0]?.getAttribute('href'), link.url, `${link.kind} link href of ${where}`);
      }
    }
  }
  // Every <a> in a Project entry points somewhere real.
  for (const anchor of list.querySelectorAll('a')) {
    const href = anchor.getAttribute('href') ?? '';
    assert.ok(href !== '' && href !== '#', `no empty or fake href in Project entries on ${path}`);
  }
}

async function mainOf(site: SiteClient, path: string): Promise<HTMLElement> {
  const response = await site.get(path);
  return one(response.html(), 'main', path);
}

async function entryIds(site: SiteClient, path: string, listSelector: string): Promise<(string | undefined)[]> {
  const main = await mainOf(site, path);
  return main.querySelectorAll(`${listSelector} [data-project]`).map((entry) => entry.getAttribute('data-project'));
}

export default defineCheck('projects', ({ site, localizedPages, test }) => {
  for (const { page, locale, path } of localizedPages) {
    const contentLocale = locale as Locale;
    if (page.id === 'projects') {
      test(`${path} shows every Project from Content, in file order`, async () => {
        const main = await mainOf(site, path);
        assertEntries(one(main, '[data-projects]', path), projects, contentLocale, path);
      });
    } else if (page.id === 'home') {
      test(`${path} shows every Featured Project from Content, in file order`, async () => {
        const main = await mainOf(site, path);
        assertEntries(
          one(main, '[data-featured-projects]', path),
          projects.filter((project) => project.featured),
          contentLocale,
          path,
        );
      });
    }
  }

  // Independent of the Content module: both Locales list the same Projects, and Home's are a subsequence of the Projects Page.
  test('Both Locales list the same Projects; Home lists a subsequence of the Projects Page', async () => {
    const all = await entryIds(site, '/projects', '[data-projects]');
    const featured = await entryIds(site, '/', '[data-featured-projects]');
    assert.ok(all.length > 0, 'at least one Project on /projects');
    assert.deepEqual(await entryIds(site, '/fr/projects', '[data-projects]'), all, '/fr/projects lists what /projects lists');
    assert.deepEqual(await entryIds(site, '/fr', '[data-featured-projects]'), featured, '/fr features what / features');
    let cursor = 0;
    for (const id of featured) {
      cursor = all.indexOf(id, cursor) + 1;
      assert.ok(cursor > 0, `Featured Project ${String(id)} appears on /projects, in the same order`);
    }
  });
});
