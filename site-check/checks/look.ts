import assert from 'node:assert/strict';

import { defineCheck, type SiteClient } from '../context.ts';

function isExternal(url: string): boolean {
  return url.startsWith('//') || url.startsWith('http://') || url.startsWith('https://');
}

/** Every stylesheet a page links, fetched from the origin under test. */
async function stylesheets(site: SiteClient, path: string): Promise<{ href: string; css: string }[]> {
  const response = await site.get(path);
  const hrefs = response
    .html()
    .querySelectorAll('link[rel="stylesheet"]')
    .map((link) => link.getAttribute('href') ?? '');
  const sheets = [];
  for (const href of hrefs) {
    assert.ok(href.startsWith('/') && !isExternal(href), `stylesheet ${href} on ${path} must be same-origin`);
    const sheet = await site.get(href);
    assert.equal(sheet.status, 200, `stylesheet ${href} on ${path}`);
    sheets.push({ href, css: sheet.body });
  }
  return sheets;
}

/** `url(...)` values of a CSS block, unquoted. */
function cssUrls(block: string): string[] {
  return [...block.matchAll(/url\(([^)]*)\)/g)].map((match) => (match[1] ?? '').trim().replaceAll(/^["']|["']$/g, ''));
}

export default defineCheck('look', ({ site, localizedPages, test }) => {
  for (const { path } of localizedPages) {
    test(`${path} loads no external resource`, async () => {
      const response = await site.get(path);
      const html = response.html();
      // canonical and hreflang links are absolute on the Site URL but load nothing.
      const loaded = html.querySelectorAll('link[href]').filter((link) => !['canonical', 'alternate'].includes(link.getAttribute('rel') ?? ''));
      const external = [...loaded, ...html.querySelectorAll('script[src]')]
        .map((element) => element.getAttribute('href') ?? element.getAttribute('src') ?? '')
        .filter((url) => isExternal(url));
      assert.deepEqual(external, [], `external resources on ${path}`);
    });

    test(`${path} uses the self-hosted JetBrains Mono`, async () => {
      const sheets = await stylesheets(site, path);
      assert.ok(sheets.length > 0, `no stylesheet linked on ${path}`);
      const faces = sheets.flatMap(({ href, css }) =>
        (css.match(/@font-face\{[^}]*\}|@font-face \{[^}]*\}/g) ?? [])
          .filter((face) => face.includes('JetBrains Mono'))
          .map((face) => ({ href, face })),
      );
      for (const weight of ['400', '500', '600']) {
        assert.ok(
          faces.some(({ face }) => face.replaceAll(' ', '').includes(`font-weight:${weight}`)),
          `no JetBrains Mono @font-face with weight ${weight}`,
        );
      }
      const fontUrls = faces.flatMap(({ href, face }) => cssUrls(face).map((url) => ({ href, url })));
      assert.ok(fontUrls.length > 0, 'JetBrains Mono @font-face has no src url');
      assert.deepEqual(
        fontUrls.filter(({ url }) => isExternal(url)),
        [],
        'font files must be self-hosted',
      );
      const latin400 = fontUrls.find(({ url }) => url.includes('latin-400-normal') && url.endsWith('.woff2'));
      assert.ok(latin400, 'no latin 400 woff2 font file');
      const fontPath = new URL(latin400.url, new URL(latin400.href, site.baseUrl)).pathname;
      const font = await site.get(fontPath);
      assert.equal(font.status, 200, `font file ${fontPath}`);
    });

    test(`${path} defines the Console colours for dark and light`, async () => {
      const sheets = await stylesheets(site, path);
      const css = sheets.map((sheet) => sheet.css.toLowerCase().replaceAll(' ', '')).join('\n');
      assert.ok(css.includes('prefers-color-scheme:light'), 'no light-scheme media query');
      for (const token of ['--bg:#0c0d0f', '--bg:#f6f6f3', '--accent:#f5b83d', '--accent:#9a5b00']) {
        assert.ok(css.includes(token), `missing Console token ${token}`);
      }
    });
  }
});
