import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';
import { servedTextResponses } from '../expected.ts';

// No email address is ever published, not even obfuscated as a mailto: link.
const LOCAL_PART_END = /[\w%+-]$/;
const DOMAIN_START = /^[a-z\d-]+\.[a-z]{2,}/i;

/** Every `local@domain.tld` in `text`, found around each `@` (no backtracking regex over the whole body). */
function emailShaped(text: string): string[] {
  const found: string[] = [];
  for (let at = text.indexOf('@'); at !== -1; at = text.indexOf('@', at + 1)) {
    const domain = DOMAIN_START.exec(text.slice(at + 1, at + 256))?.[0];
    if (domain && LOCAL_PART_END.test(text.slice(Math.max(0, at - 1), at))) found.push(text.slice(Math.max(0, at - 32), at + 1 + domain.length));
  }
  return found;
}

export default defineCheck('no-email', ({ site, localizedPages, test }) => {
  for (const [path] of servedTextResponses(localizedPages)) {
    test(`${path} response contains no mailto: and no email address`, async () => {
      const { body } = await site.get(path);
      assert.ok(!body.toLowerCase().includes('mailto:'), `mailto: on ${path}`);
      assert.deepEqual(emailShaped(body), [], `email-shaped strings on ${path}`);
    });
  }
});
