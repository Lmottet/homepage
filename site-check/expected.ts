// Fixed expectations shared by several Site check modules. Written out by hand on purpose: never import them from `src/`,
// so a mistake there cannot hide here.

import type { KnownGap } from './context.ts';

/** The production origin (ADR 0001). The `head` check asserts the configured Site URL equals it. */
export const SITE = 'https://lionelmottet.dev';

/**
Preview URLs answer an unknown URL with a bare "Not found" (still status 404), ignoring `not_found_handling: "404-page"`,
so neither the Not Found Page nor `_headers` applies there. Production and `wrangler dev` honour it, and the check still
asserts it on both. Upstream: https://github.com/cloudflare/workers-sdk/issues/16047. Drop this once it is fixed.
*/
export const PREVIEW_NOT_FOUND_GAP: KnownGap = {
  on: 'preview',
  reason: 'Preview URLs ignore not_found_handling "404-page" (cloudflare/workers-sdk#16047); asserted on local and production',
};

/**
Every served text response, with the status it must answer: each Localized Page (the Not Found Pages answer 200 at
`/404` and `/fr/404`), one unknown URL per Locale (404) and every generated text file. The `hygiene` and `no-email` checks
both read it: append new served text files here.
*/
export function servedTextResponses(localizedPages: readonly { path: string }[]): readonly (readonly [path: string, status: number])[] {
  return [
    ...localizedPages.map(({ path }) => [path, 200] as const),
    ['/nope', 404],
    ['/fr/nope', 404],
    ['/robots.txt', 200],
    ['/sitemap.xml', 200],
    ['/build-info.json', 200],
    ['/llms.txt', 200],
    ['/fr/llms.txt', 200],
    ['/favicon.svg', 200],
  ];
}
