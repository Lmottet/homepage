import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';

/** Every Canonical URL path, written out by hand from ADR 0001 so a registry mistake cannot hide here. */
const CANONICAL_PATHS: readonly (readonly [path: string, lang: string])[] = [
  ['/', 'en'],
  ['/projects', 'en'],
  ['/about', 'en'],
  ['/fr', 'fr'],
  ['/fr/projects', 'fr'],
  ['/fr/about', 'fr'],
];

/** Other spellings of a Localized Page path that must 307 to it. */
function otherSpellings(path: string): string[] {
  return path === '/' ? ['/index.html'] : [`${path}/`, `${path}.html`, `${path}/index.html`];
}

const byText = (a: string, b: string) => a.localeCompare(b);

export default defineCheck('canonical', ({ site, localizedPages: allLocalizedPages, test }) => {
  // Non-indexable Pages (Not Found) have no Canonical URL.
  const localizedPages = allLocalizedPages.filter(({ page }) => page.indexable);

  for (const [path, lang] of CANONICAL_PATHS) {
    test(`${path} is a Canonical URL (200, lang="${lang}")`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, 200, `status of ${path}`);
      assert.equal(response.html().querySelector('html')?.getAttribute('lang'), lang, `<html lang> of ${path}`);
    });
  }

  test('the Page registry lists exactly the Canonical URLs', () => {
    assert.deepEqual(localizedPages.map(({ path }) => path).toSorted(byText), CANONICAL_PATHS.map(([path]) => path).toSorted(byText));
  });

  const redirects = [
    ['/projects/', '/projects'],
    ['/projects.html', '/projects'],
    ['/fr/projects/', '/fr/projects'],
    ...localizedPages.flatMap(({ path }) => otherSpellings(path).map((spelling) => [spelling, path] as const)),
  ] as const;
  const uniqueRedirects = new Map(redirects);
  for (const [from, to] of uniqueRedirects) {
    test(`${from} redirects with 307 to ${to}`, async () => {
      const response = await site.get(from);
      assert.equal(response.status, 307, `status of ${from}`);
      const location = response.headers.get('location');
      assert.ok(location, `no Location header on ${from}`);
      assert.equal(new URL(location, response.url).pathname, to, `Location of ${from}`);
    });
  }

  test('/pages.json is not served', async () => {
    const response = await site.get('/pages.json');
    assert.equal(response.status, 404, 'status of /pages.json');
  });
});
