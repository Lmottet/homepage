import assert from 'node:assert/strict';

import type { HTMLElement } from 'node-html-parser';

import { locales, localizePath } from '../../src/site/locales.ts';
import { pages, type PageDefinition } from '../../src/site/pages.ts';
import { defineCheck } from '../context.ts';

// Markup hooks (stable attributes, not visual classes):
//   <nav data-nav> … <a data-page-id="projects" href="/fr/projects" aria-current="page"> …
//   <div data-language-switcher> … <a href="/fr/projects" hreflang="fr" lang="fr" aria-current="true"> …
// The layout renders each of them twice (desktop sidebar and mobile menu); every instance is checked.

function instances(root: HTMLElement, selector: string, path: string): HTMLElement[] {
  const found = root.querySelectorAll(selector);
  assert.ok(found.length > 0, `no ${selector} on ${path}`);
  return found;
}

export default defineCheck('navigation', ({ site, localizedPages, test }) => {
  const navPages = pages.filter((page: PageDefinition) => page.inNav);

  for (const { page, locale, path } of localizedPages) {
    test(`${path} switcher links to the same Page in every Locale`, async () => {
      const response = await site.get(path);
      const html = response.html();
      for (const switcher of instances(html, '[data-language-switcher]', path)) {
        const links = switcher.querySelectorAll('a');
        assert.deepEqual(
          links.map((link) => link.getAttribute('hreflang')),
          [...locales],
          `switcher Locales on ${path}`,
        );
        for (const link of links) {
          const target = link.getAttribute('hreflang') ?? '';
          assert.equal(link.getAttribute('href'), localizePath(page.path, target), `switcher href for ${target} on ${path}`);
          assert.equal(link.getAttribute('lang'), target, `switcher lang for ${target} on ${path}`);
          const current = link.getAttribute('aria-current');
          if (target === locale) assert.ok(current && current !== 'false', `switcher link ${target} on ${path} lacks aria-current`);
          else assert.equal(current, undefined, `switcher link ${target} on ${path} must not have aria-current`);
        }
      }
    });

    if (!page.inNav) continue;
    test(`${path} nav lists every Page and marks only this one as current`, async () => {
      const response = await site.get(path);
      const html = response.html();
      for (const nav of instances(html, 'nav[data-nav]', path)) {
        const links = nav.querySelectorAll('a[data-page-id]');
        assert.deepEqual(
          links.map((link) => link.getAttribute('data-page-id')),
          navPages.map(({ id }) => id),
          `nav entries on ${path}`,
        );
        for (const link of links) {
          const target = navPages.find(({ id }) => id === link.getAttribute('data-page-id'));
          assert.ok(target);
          assert.equal(link.getAttribute('href'), localizePath(target.path, locale), `nav href of ${target.id} on ${path}`);
        }
        const current = nav.querySelectorAll('a[aria-current="page"]');
        assert.equal(current.length, 1, `exactly one current nav entry on ${path}`);
        assert.equal(current[0]?.getAttribute('data-page-id'), page.id, `current nav entry on ${path}`);
      }
    });
  }

  // Literal anchor from the ticket, independent of the registry and localizePath.
  test('/fr/projects switcher and nav, written out', async () => {
    const response = await site.get('/fr/projects');
    const html = response.html();
    const switcher = instances(html, '[data-language-switcher]', '/fr/projects')[0];
    assert.deepEqual(
      switcher?.querySelectorAll('a').map((link) => [link.getAttribute('href'), link.getAttribute('hreflang'), link.hasAttribute('aria-current')]),
      [
        ['/projects', 'en', false],
        ['/fr/projects', 'fr', true],
      ],
    );
    const nav = instances(html, 'nav[data-nav]', '/fr/projects')[0];
    assert.deepEqual(
      nav?.querySelectorAll('a[data-page-id]').map((link) => [link.getAttribute('href'), link.getAttribute('aria-current') ?? null]),
      [
        ['/fr', null],
        ['/fr/projects', 'page'],
        ['/fr/about', null],
      ],
    );
  });
});
