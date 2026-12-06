import assert from 'node:assert/strict';

import { exactlyOne } from '../assertions.ts';
import { defineCheck } from '../context.ts';

// Every Localized Page has exactly one h1, inside <main> (spec: screen-reader users navigate by headings).
export default defineCheck('headings', ({ site, localizedPages, test }) => {
  for (const { path } of localizedPages) {
    test(`${path} has exactly one h1, inside main`, async () => {
      const response = await site.get(path);
      const html = response.html();
      assert.equal(html.querySelectorAll('h1').length, 1, `h1 count on ${path}`);
      assert.equal(exactlyOne(html, 'main', path).querySelectorAll('h1').length, 1, `h1 inside main on ${path}`);
    });
  }
});
