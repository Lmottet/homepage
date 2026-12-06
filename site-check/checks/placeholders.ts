import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';

// The launch gate. The build publishes ALLOW_PLACEHOLDERS (src/content/launch.ts) as `/build-info.json`, so the check reads
// the value the served Site was built with, never the source. A missing or malformed value fails (closed, never "allowed").
const BUILD_INFO_PATH = '/build-info.json';

export default defineCheck('placeholders', ({ site, localizedPages, test }) => {
  test('Placeholders are counted and allowed only before launch', async () => {
    let total = 0;
    const perPage: string[] = [];
    for (const { path } of localizedPages) {
      const response = await site.get(path);
      const html = response.html();
      // Page body: `data-placeholder` elements. Head (title, meta content): the `[placeholder] <hint>` form.
      const head = [
        html.querySelector('title')?.text ?? '',
        ...html.querySelectorAll('meta[content]').map((meta) => meta.getAttribute('content') ?? ''),
      ];
      const count = html.querySelectorAll('[data-placeholder]').length + head.filter((text) => text.includes('[placeholder]')).length;
      total += count;
      perPage.push(`${path}: ${count}`);
    }
    // Always reported, pass or fail.
    console.log(`        ${total} Placeholder(s) across ${localizedPages.length} Localized Pages (${perPage.join(', ')})`);

    const info = await site.get(BUILD_INFO_PATH);
    assert.equal(info.status, 200, `${BUILD_INFO_PATH} must be served (status ${info.status})`);
    const { allowPlaceholders } = JSON.parse(info.body) as { allowPlaceholders?: unknown };
    assert.equal(typeof allowPlaceholders, 'boolean', `${BUILD_INFO_PATH} must carry a boolean allowPlaceholders`);

    console.log(`        ALLOW_PLACEHOLDERS=${String(allowPlaceholders)}`);
    if (allowPlaceholders === false) assert.equal(total, 0, `${total} Placeholder(s) left with ALLOW_PLACEHOLDERS=false`);
  });
});
