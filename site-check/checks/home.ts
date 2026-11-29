import assert from 'node:assert/strict';

import type { HTMLElement } from 'node-html-parser';

import { profile } from '../../src/content/profile.ts';
import { isPlaceholder, localize, type Locale, type Placeholder } from '../../src/content/types.ts';
import { defineCheck } from '../context.ts';

// Markup hooks (stable attributes, not visual classes):
//   <main> … <h1>name</h1> <p data-profile="headline">…</p> <p data-profile="short-bio">…</p>
//   <ul data-socials><li data-social>…</li></ul>
// A Placeholder renders as an element with `data-placeholder` whose text is its hint.

function shownText(value: string | Placeholder): string {
  return isPlaceholder(value) ? value.hint : value;
}

function one(root: HTMLElement, selector: string, path: string): HTMLElement {
  const found = root.querySelectorAll(selector);
  assert.equal(found.length, 1, `exactly one ${selector} on ${path}`);
  const [first] = found;
  assert.ok(first);
  return first;
}

function assertShows(element: HTMLElement, value: string | Placeholder, what: string): void {
  assert.equal(element.text.trim(), shownText(value), what);
  // eslint-disable-next-line unicorn/dom-node-dataset -- node-html-parser has no typed dataset
  const isMarked = element.getAttribute('data-placeholder') !== undefined || element.querySelector('[data-placeholder]') !== null;
  assert.equal(isMarked, isPlaceholder(value), `${what}: data-placeholder only on a Placeholder`);
}

export default defineCheck('home', ({ site, localizedPages, test }) => {
  for (const { page, locale, path } of localizedPages) {
    if (page.id !== 'home') continue;
    const contentLocale = locale as Locale;

    test(`${path} bio block shows the profile from Content`, async () => {
      const response = await site.get(path);
      const html = response.html();
      assert.equal(one(html, 'h1', path).text.trim(), profile.name, `h1 on ${path}`);
      const main = one(html, 'main', path);
      assertShows(one(main, '[data-profile="headline"]', path), localize(profile.headline, contentLocale), `headline on ${path}`);
      assertShows(one(main, '[data-profile="short-bio"]', path), localize(profile.shortBio, contentLocale), `short bio on ${path}`);
    });

    test(`${path} lists every social from Content, in file order`, async () => {
      const response = await site.get(path);
      const main = one(response.html(), 'main', path);
      const entries = one(main, '[data-socials]', path).querySelectorAll('[data-social]');
      assert.equal(entries.length, profile.socials.length, `socials on ${path}`);
      for (const [index, social] of profile.socials.entries()) {
        const entry = entries[index];
        assert.ok(entry, `social ${index} on ${path}`);
        const links = entry.querySelectorAll('a');
        if (isPlaceholder(social.url)) assert.equal(links.length, 0, `social ${index} on ${path}: no link to a Placeholder URL`);
        else assert.equal(links[0]?.getAttribute('href'), social.url, `social ${index} href on ${path}`);
        for (const value of [social.network, social.handle]) {
          assert.ok(entry.text.includes(shownText(value)), `social ${index} on ${path} shows "${shownText(value)}"`);
        }
      }
    });
  }

  // Literal anchor from the ticket, independent of the Content module.
  test('/ and /fr have one h1 with the name', async () => {
    for (const path of ['/', '/fr']) {
      const response = await site.get(path);
      const h1 = response.html().querySelectorAll('h1');
      assert.deepEqual(
        h1.map((element) => element.text.trim()),
        ['Lionel Mottet'],
        `h1 on ${path}`,
      );
    }
  });
});
