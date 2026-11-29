import assert from 'node:assert/strict';

import { HTMLElement, NodeType } from 'node-html-parser';

import en from '../../messages/en.json' with { type: 'json' };
import fr from '../../messages/fr.json' with { type: 'json' };
import { pages, type PageDefinition } from '../../src/site/pages.ts';
import { defineCheck } from '../context.ts';

// Markup hook: the Not Found content sits in `[data-not-found]` (the shell around it carries the owner name).

const uiStrings: Record<string, Record<string, string>> = { en, fr };

/** Unknown URLs, written out by hand: the Locale they must answer in and where "back home" must point. */
const UNKNOWN_URLS: readonly (readonly [path: string, lang: string, home: string])[] = [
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

  for (const [path, lang, home] of UNKNOWN_URLS) {
    test(`${path} returns 404 with the Not Found Page in lang="${lang}"`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, 404, `status of ${path}`);
      const html = response.html();
      assert.equal(html.querySelector('html')?.getAttribute('lang'), lang, `<html lang> of ${path}`);
      const content = html.querySelector('[data-not-found]');
      assert.ok(content, `no [data-not-found] content on ${path}`);
      assert.ok(
        content.querySelectorAll('a').some((link) => link.getAttribute('href') === home),
        `no link back home (${home}) on ${path}`,
      );
    });

    test(`${path} is noindex, has no canonical and a localized title`, async () => {
      const response = await site.get(path);
      const html = response.html();
      assert.equal(html.querySelector('meta[name="robots"]')?.getAttribute('content'), 'noindex', `robots meta on ${path}`);
      assert.equal(html.querySelectorAll('link[rel="canonical"]').length, 0, `canonical on ${path}`);
      const titles = html.querySelectorAll('title');
      assert.equal(titles.length, 1, `exactly one <title> on ${path}`);
      assert.equal(titles[0]?.text, uiStrings[lang]?.not_found_title, `<title> of ${path}`);
    });

    test(`${path} Not Found content is only UI Strings`, async () => {
      const response = await site.get(path);
      const content = response.html().querySelector('[data-not-found]');
      assert.ok(content, `no [data-not-found] content on ${path}`);
      const allowed = new Set(Object.values(uiStrings[lang] ?? {}));
      const found = texts(content);
      assert.ok(found.length > 0, `empty Not Found content on ${path}`);
      for (const text of found) assert.ok(allowed.has(text), `"${text}" on ${path} is not a ${lang} UI String`);
    });
  }
});
