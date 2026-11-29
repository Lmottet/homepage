import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';
import { PREVIEW_NOT_FOUND_GAP } from '../expected.ts';

// Site icons: browsers fetch /favicon.ico on their own, so it must exist even without a link tag. Written out by hand.

/** Each icon with the content types it may be served as (Workers sends the IANA `image/vnd.microsoft.icon` for .ico). */
const ICONS: readonly (readonly [path: string, contentTypes: readonly string[]])[] = [
  ['/favicon.ico', ['image/vnd.microsoft.icon', 'image/x-icon']],
  ['/favicon.svg', ['image/svg+xml']],
  ['/apple-touch-icon.png', ['image/png']],
];

/** `rel href` of each icon link every page's head must carry. */
const LINKS = ['icon /favicon.ico', 'icon /favicon.svg', 'apple-touch-icon /apple-touch-icon.png'];

export default defineCheck('icons', ({ site, localizedPages, test }) => {
  for (const [path, contentTypes] of ICONS) {
    test(`${path} is served as ${contentTypes.join(' or ')}`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, 200);
      const contentType = response.headers.get('content-type')?.split(';', 1)[0] ?? '';
      assert.ok(contentTypes.includes(contentType), `content-type ${contentType}`);
    });
  }

  const linksIcons = (path: string) => async () => {
    const response = await site.get(path);
    const links = response
      .html()
      .querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')
      .map((link) => `${link.getAttribute('rel')} ${link.getAttribute('href')}`);
    assert.deepEqual(links, LINKS);
  };

  for (const { path } of localizedPages) {
    test(`${path} links the site icons`, linksIcons(path));
  }
  test('/nope (Not Found) links the site icons', linksIcons('/nope'), { knownGap: PREVIEW_NOT_FOUND_GAP });
});
