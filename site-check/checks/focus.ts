import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';

/** Keyboard focus is visible on every link: a 2px accent outline with a 2px offset. */
export default defineCheck('focus', ({ site, test }) => {
  test('stylesheets draw a 2px accent focus ring', async () => {
    const page = await site.get('/');
    const hrefs = page
      .html()
      .querySelectorAll('link[rel="stylesheet"]')
      .map((link) => link.getAttribute('href') ?? '');
    const sheets = await Promise.all(hrefs.map((href) => site.get(href)));
    const css = sheets
      .map((sheet) => sheet.body)
      .join('\n')
      .replaceAll(/\s+/g, '');
    const rule = /:focus-visible\{([^}]*)\}/.exec(css)?.[1] ?? '';
    assert.ok(rule.includes('outline:2pxsolidvar(--accent)'), `focus-visible rule lacks a 2px accent outline: ${rule || '(none)'}`);
    assert.ok(rule.includes('outline-offset:2px'), `focus-visible rule lacks a 2px offset: ${rule || '(none)'}`);
  });
});
