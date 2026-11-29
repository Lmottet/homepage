import assert from 'node:assert/strict';

import { HTMLElement, NodeType } from 'node-html-parser';

import type { Locale } from '../../src/site/locales.ts';
import { pages, type PageDefinition } from '../../src/site/pages.ts';
import { uiStrings } from '../../src/site/ui-strings.ts';
import { defineCheck } from '../context.ts';
import { PREVIEW_NOT_FOUND_GAP } from '../expected.ts';

// Markup hook: the Not Found content sits in `[data-not-found]` (the shell around it carries the owner name).

/** Unknown URLs, written out by hand: the Locale they must answer in and where "back home" must point. */
const UNKNOWN_URLS: readonly (readonly [path: string, lang: Locale, home: string])[] = [
  ['/nope', 'en', '/'],
  ['/deep/nope', 'en', '/'],
  ['/fr/nope', 'fr', '/fr'],
  ['/fr/deep/nope', 'fr', '/fr'],
];

/** Non-empty text of every text node under `element`. */
function texts(element: HTMLElement): string[] {
  const found: string[] = [];
  for (const node of element.childNodes) {
    if (node instanceof HTMLElement) found.push(...texts(node));
    else if (node.nodeType === NodeType.TEXT_NODE && node.text.trim()) found.push(node.text.trim());
  }
  return found;
}

export default defineCheck('not-found', ({ site, test }) => {
  test('the Not Found Page is in the Page registry, non-indexable and out of the nav', () => {
    const page = pages.find(({ id }) => id === 'notFound') as PageDefinition | undefined;
    assert.ok(page, 'no notFound entry in the Page registry');
    assert.equal(page.indexable, false);
    assert.equal(page.inNav, false);
  });

  // Requested directly, the Not Found Pages' own files answer 200 (an assets-only Worker cannot turn an existing file into a
  // 404). They must never be an indexable soft 200: noindex in both the robots meta and the X-Robots-Tag header.
  for (const [path, lang] of [
    ['/404', 'en'],
    ['/fr/404', 'fr'],
  ] as const) {
    test(`${path} requested directly answers 200 with the "${lang}" Not Found Page, noindex in meta and X-Robots-Tag`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, 200, `status of ${path}`);
      const html = response.html();
      assert.equal(html.querySelector('html')?.getAttribute('lang'), lang, `<html lang> of ${path}`);
      assert.ok(html.querySelector('[data-not-found]'), `no [data-not-found] content on ${path}`);
      assert.equal(html.querySelector('meta[name="robots"]')?.getAttribute('content'), 'noindex', `robots meta on ${path}`);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex', `X-Robots-Tag on ${path}`);
    });
  }

  for (const [path, lang, home] of UNKNOWN_URLS) {
    // Asserted on every Target, Previews included: an unknown URL is never a soft 404.
    test(`${path} returns status 404`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, 404, `status of ${path}`);
    });

    test(
      `${path} shows the Not Found Page in lang="${lang}" with a link back home`,
      async () => {
        const response = await site.get(path);
        const html = response.html();
        assert.equal(html.querySelector('html')?.getAttribute('lang'), lang, `<html lang> of ${path}`);
        const content = html.querySelector('[data-not-found]');
        assert.ok(content, `no [data-not-found] content on ${path}`);
        assert.ok(
          content.querySelectorAll('a').some((link) => link.getAttribute('href') === home),
          `no link back home (${home}) on ${path}`,
        );
      },
      { knownGap: PREVIEW_NOT_FOUND_GAP },
    );

    test(
      `${path} is noindex, has no canonical and a localized title`,
      async () => {
        const response = await site.get(path);
        const html = response.html();
        assert.equal(html.querySelector('meta[name="robots"]')?.getAttribute('content'), 'noindex', `robots meta on ${path}`);
        assert.equal(html.querySelectorAll('link[rel="canonical"]').length, 0, `canonical on ${path}`);
        const titles = html.querySelectorAll('title');
        assert.equal(titles.length, 1, `exactly one <title> on ${path}`);
        assert.equal(titles[0]?.text, uiStrings[lang].not_found_title, `<title> of ${path}`);
      },
      { knownGap: PREVIEW_NOT_FOUND_GAP },
    );

    test(
      `${path} Not Found content is only UI Strings`,
      async () => {
        const response = await site.get(path);
        const content = response.html().querySelector('[data-not-found]');
        assert.ok(content, `no [data-not-found] content on ${path}`);
        const allowed = new Set(Object.values(uiStrings[lang]));
        const found = texts(content);
        assert.ok(found.length > 0, `empty Not Found content on ${path}`);
        for (const text of found) assert.ok(allowed.has(text), `"${text}" on ${path} is not a ${lang} UI String`);
      },
      { knownGap: PREVIEW_NOT_FOUND_GAP },
    );
  }
});
