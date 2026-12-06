import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';

import { defineCheck } from '../context.ts';

// Pixel, the owner's cat (#43): decoration on every Page, never Content. His motion, the greeting, the tap on the top
// bar, reduced motion and print happen in the browser: #43 lists the checks to do by hand.

/** Gzip budget for one instance's markup (#43). */
const MAX_GZIP_BYTES = 3072;

/** His name: the Site never shows it, nor tells it to AI systems. */
const NAME = /\bPixel\b/;

/** Every `href` value and `url()` reference in some markup. */
function references(markup: string): string[] {
  return [...markup.matchAll(/(?:href=["']|url\(\s*["']?)([^"')]*)/g)].map((match) => match[1] ?? '');
}

export default defineCheck('pixel', ({ site, localizedPages, test }) => {
  for (const { path } of localizedPages) {
    test(`${path} has Pixel at the sidebar foot and on the top bar, decorative and loading nothing`, async () => {
      const response = await site.get(path);
      const instances = response.html().querySelectorAll('[data-pixel]');
      const places = instances.map((pixel) => pixel.getAttribute('data-place') ?? '');
      assert.deepEqual(places, ['sidebar', 'bar'], 'one Pixel per place');
      for (const [index, pixel] of instances.entries()) {
        const where = `${places[index] ?? ''} Pixel on ${path}`;
        const markup = pixel.toString();
        assert.equal(pixel.getAttribute('aria-hidden'), 'true', `${where}: aria-hidden`);
        assert.equal(pixel.text.trim(), '', `${where}: no text`);
        assert.equal(pixel.querySelector('svg')?.getAttribute('focusable'), 'false', `${where}: svg focusable="false"`);
        assert.doesNotMatch(markup, /\stabindex=/i, `${where}: no tabindex`);
        assert.equal(pixel.querySelectorAll('title, desc, img, image').length, 0, `${where}: no title, desc, img or image`);
        assert.deepEqual(
          references(markup).filter((reference) => !reference.startsWith('#')),
          [],
          `${where}: references only #fragments`,
        );
      }
    });
  }

  test(`one Pixel's markup is at most ${MAX_GZIP_BYTES} bytes gzipped`, async () => {
    const response = await site.get('/');
    const pixel = response.html().querySelector('[data-pixel]');
    assert.ok(pixel, 'a Pixel on /');
    const size = gzipSync(pixel.toString()).length;
    console.log(`        ${size} bytes gzipped`);
    assert.ok(size <= MAX_GZIP_BYTES, `${size} bytes gzipped`);
  });

  test('neither the JSON-LD nor either llms.txt names Pixel', async () => {
    for (const { path } of localizedPages) {
      const response = await site.get(path);
      const scripts = response.html().querySelectorAll('script[type="application/ld+json"]');
      for (const script of scripts) {
        assert.doesNotMatch(script.rawText, NAME, `JSON-LD on ${path}`);
      }
    }
    for (const path of ['/llms.txt', '/fr/llms.txt']) {
      const response = await site.get(path);
      assert.equal(response.status, 200, `status of ${path}`);
      assert.doesNotMatch(response.body, NAME, path);
    }
  });
});
