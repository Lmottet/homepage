import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';

// No served text points at a build-time origin: the prerenderer fetches from a preview server on 127.0.0.1.
const BUILD_ORIGINS = ['localhost', '127.0.0.1'];

export default defineCheck('hygiene', ({ site, localizedPages, test }) => {
  // Every served text response, with its expected status (Not Found Pages answer 404). Append new files (llms.txt) here.
  const responses: readonly (readonly [path: string, status: number])[] = [
    ...localizedPages.filter(({ page }) => page.indexable).map(({ path }) => [path, 200] as const),
    ['/nope', 404],
    ['/fr/nope', 404],
    ['/robots.txt', 200],
    ['/sitemap.xml', 200],
    ['/build-info.json', 200],
    ['/llms.txt', 200],
    ['/fr/llms.txt', 200],
  ];
  for (const [path, status] of responses) {
    test(`${path} response never mentions localhost or 127.0.0.1`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, status, `status of ${path}`);
      const body = response.body.toLowerCase();
      for (const origin of BUILD_ORIGINS) assert.ok(!body.includes(origin), `${origin} in ${path}`);
    });
  }
});
