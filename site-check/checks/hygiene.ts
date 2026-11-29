import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';
import { servedTextResponses } from '../expected.ts';

// No served text points at a build-time origin: the prerenderer fetches from a preview server on 127.0.0.1.
const BUILD_ORIGINS = ['localhost', '127.0.0.1'];

export default defineCheck('hygiene', ({ site, localizedPages, test }) => {
  for (const [path, status] of servedTextResponses(localizedPages)) {
    test(`${path} response never mentions localhost or 127.0.0.1`, async () => {
      const response = await site.get(path);
      assert.equal(response.status, status, `status of ${path}`);
      const body = response.body.toLowerCase();
      for (const origin of BUILD_ORIGINS) assert.ok(!body.includes(origin), `${origin} in ${path}`);
    });
  }
});
