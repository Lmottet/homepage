import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';

export default defineCheck('routing', ({ site, localizedPages, test }) => {
  for (const page of localizedPages) {
    test(`${page.path} returns 200 with <html lang="${page.locale}">`, async () => {
      const response = await site.get(page.path);
      assert.equal(response.status, 200, `status of ${page.path}`);
      const lang = response.html().querySelector('html')?.getAttribute('lang');
      assert.equal(lang, page.locale, `<html lang> of ${page.path}`);
    });
  }
});
