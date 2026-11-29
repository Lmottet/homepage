import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';

/** Keyboard focus is visible on every link: a 2px accent outline with a 2px offset. */
export default defineCheck('focus', ({ site, test }) => {
  test('stylesheets draw a 2px accent focus ring', async () => {
    const html = (await site.get('/')).html();
    const hrefs = html.querySelectorAll('link[rel="stylesheet"]').map((link) => link.getAttribute('href') ?? '');
    const css = (await Promise.all(hrefs.map(async (href) => (await site.get(href)).body))).join('\n').replaceAll(/\s+/g, '');
    const rule = /:focus-visible\{([^}]*)\}/.exec(css)?.[1] ?? '';
    assert.ok(rule.includes('outline:2pxsolidvar(--accent)'), `focus-visible rule lacks a 2px accent outline: ${rule || '(none)'}`);
    assert.ok(rule.includes('outline-offset:2px'), `focus-visible rule lacks a 2px offset: ${rule || '(none)'}`);
  });
});
