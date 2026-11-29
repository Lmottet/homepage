import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';
import { PREVIEW_NOT_FOUND_GAP, SITE } from '../expected.ts';

// Static head tags for search engines and link-preview crawlers (no JavaScript), read from the served HTML.
// Expected URLs are written out by hand from ADR 0001, so a registry or helper mistake cannot hide here.

interface Expected {
  path: string;
  /** `og:locale` (language_TERRITORY); `og:locale:alternate` lists the other Locale's. */
  ogLocale: 'en_US' | 'fr_FR';
  canonical: string;
  en: string;
  fr: string;
}

const INDEXABLE: readonly Expected[] = [
  { path: '/', ogLocale: 'en_US', canonical: `${SITE}/`, en: `${SITE}/`, fr: `${SITE}/fr` },
  { path: '/fr', ogLocale: 'fr_FR', canonical: `${SITE}/fr`, en: `${SITE}/`, fr: `${SITE}/fr` },
  { path: '/projects', ogLocale: 'en_US', canonical: `${SITE}/projects`, en: `${SITE}/projects`, fr: `${SITE}/fr/projects` },
  { path: '/fr/projects', ogLocale: 'fr_FR', canonical: `${SITE}/fr/projects`, en: `${SITE}/projects`, fr: `${SITE}/fr/projects` },
  { path: '/about', ogLocale: 'en_US', canonical: `${SITE}/about`, en: `${SITE}/about`, fr: `${SITE}/fr/about` },
  { path: '/fr/about', ogLocale: 'fr_FR', canonical: `${SITE}/fr/about`, en: `${SITE}/about`, fr: `${SITE}/fr/about` },
];

export default defineCheck('head', ({ site, siteUrl, test }) => {
  async function htmlOf(path: string) {
    const response = await site.get(path);
    return response.html();
  }

  test('the Site URL is the production origin', () => {
    assert.equal(siteUrl, SITE);
  });

  for (const { path, ogLocale, canonical, en, fr } of INDEXABLE) {
    test(`${path} has one title, a description, OG and Twitter tags`, async () => {
      const html = await htmlOf(path);
      const titles = html.querySelectorAll('title');
      assert.equal(titles.length, 1, `exactly one <title> on ${path}`);
      assert.ok(titles[0]?.text.trim(), `empty <title> on ${path}`);
      const meta = (selector: string) => {
        const found = html.querySelectorAll(selector);
        assert.equal(found.length, 1, `exactly one ${selector} on ${path}`);
        const content = found[0]?.getAttribute('content')?.trim();
        assert.ok(content, `empty ${selector} on ${path}`);
        return content;
      };
      meta('meta[name="description"]');
      meta('meta[property="og:title"]');
      meta('meta[property="og:description"]');
      assert.equal(meta('meta[property="og:url"]'), canonical, `og:url on ${path}`);
      const image = meta('meta[property="og:image"]');
      assert.ok(image.startsWith(`${SITE}/`), `og:image on ${path} is not absolute on ${SITE}: ${image}`);
      assert.ok(meta('meta[name="twitter:card"]'), `twitter:card on ${path}`);
      assert.equal(meta('meta[property="og:locale"]'), ogLocale, `og:locale on ${path}`);
      assert.equal(meta('meta[property="og:locale:alternate"]'), ogLocale === 'en_US' ? 'fr_FR' : 'en_US', `og:locale:alternate on ${path}`);
    });

    test(`${path} has the canonical ${canonical}`, async () => {
      const html = await htmlOf(path);
      const links = html.querySelectorAll('link[rel="canonical"]');
      assert.deepEqual(
        links.map((link) => link.getAttribute('href')),
        [canonical],
        `canonical on ${path}`,
      );
    });

    test(`${path} has hreflang en, fr and x-default`, async () => {
      const html = await htmlOf(path);
      const links = html.querySelectorAll('link[rel="alternate"][hreflang]');
      const alternates = links
        .map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')])
        .toSorted((a, b) => String(a[0]).localeCompare(String(b[0])));
      assert.deepEqual(
        alternates,
        [
          ['en', en],
          ['fr', fr],
          ['x-default', en],
        ],
        `hreflang links on ${path}`,
      );
    });
  }

  for (const path of ['/nope', '/fr/nope']) {
    test(
      `${path} (Not Found) has no canonical, hreflang or OG URL`,
      async () => {
        const html = await htmlOf(path);
        assert.equal(html.querySelector('meta[name="robots"]')?.getAttribute('content'), 'noindex', `robots meta on ${path}`);
        assert.equal(html.querySelectorAll('link[rel="canonical"]').length, 0, `canonical on ${path}`);
        assert.equal(html.querySelectorAll('link[rel="alternate"][hreflang]').length, 0, `hreflang on ${path}`);
        assert.equal(html.querySelectorAll('meta[property="og:url"]').length, 0, `og:url on ${path}`);
      },
      { knownGap: PREVIEW_NOT_FOUND_GAP },
    );
  }
});
