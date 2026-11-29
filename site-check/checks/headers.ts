import assert from 'node:assert/strict';
import http from 'node:http';
import https from 'node:https';

import { defineCheck, type SiteClient, type TestOptions } from '../context.ts';
import { PREVIEW_NOT_FOUND_GAP } from '../expected.ts';

// Expected values come from the spec ("Hosting and headers") and decision #11, written out by hand on purpose: they are
// the source of truth that public/_headers must match, not a copy of it.
const SECURITY_HEADERS: readonly (readonly [name: string, value: string])[] = [
  ['content-security-policy', "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'none'"],
  ['strict-transport-security', 'max-age=31536000; includeSubDomains'],
  ['x-content-type-options', 'nosniff'],
  ['referrer-policy', 'strict-origin-when-cross-origin'],
  ['x-frame-options', 'DENY'],
  ['cross-origin-opener-policy', 'same-origin'],
  ['permissions-policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()'],
];

const ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable';

/** Paths probed by hand, with the status each must answer. */
const PROBED: readonly (readonly [path: string, status: number])[] = [
  ['/', 200],
  ['/fr', 200],
  ['/fr/projects', 200],
  ['/fr/xyz', 404],
];

/** Non-asset files that must keep the revalidating default (probed whether or not they exist yet). */
const REVALIDATING_FILES = ['/sitemap.xml', '/robots.txt', '/llms.txt', '/fr/llms.txt'];

/** One hashed `/assets/*` file linked from the Home Page. */
async function hashedAsset(site: SiteClient): Promise<string> {
  const home = await site.get('/');
  const html = home.html();
  const urls = [...html.querySelectorAll('script[src]'), ...html.querySelectorAll('link[href]')].map(
    (element) => element.getAttribute('src') ?? element.getAttribute('href') ?? '',
  );
  const asset = urls.find((url) => url.startsWith('/assets/'));
  assert.ok(asset, 'no /assets/* file linked from /');
  return asset;
}

/** The OG image path from the Home Page, once head tags add it. */
async function ogImagePath(site: SiteClient): Promise<string | undefined> {
  const home = await site.get('/');
  const content = home.html().querySelector('meta[property="og:image"]')?.getAttribute('content');
  return content ? new URL(content, site.baseUrl).pathname : undefined;
}

// How many `Content-Security-Policy` header lines `path` answers with. Fetch's `Headers` joins repeated headers with
// ", ", which would hide a second policy, so this reads the raw header list.
function cspHeaderCount(site: SiteClient, path: string): Promise<number> {
  const url = new URL(path, site.baseUrl);
  const get = url.protocol === 'https:' ? https.get : http.get;
  return new Promise((resolve, reject) => {
    get(url, (response) => {
      response.resume();
      const names = response.rawHeaders.filter((_, index) => index % 2 === 0);
      resolve(names.filter((name) => name.toLowerCase() === 'content-security-policy').length);
    }).on('error', reject);
  });
}

function assertSecurityHeaders(path: string, headers: Headers): void {
  for (const [name, value] of SECURITY_HEADERS) assert.equal(headers.get(name), value, `${name} on ${path}`);
}

function assertNotImmutable(path: string, headers: Headers): void {
  assert.ok(!(headers.get('cache-control') ?? '').includes('immutable'), `immutable on ${path}`);
}

export default defineCheck('headers', ({ site, test }) => {
  for (const [path, status] of PROBED) {
    // An unknown URL on a Preview gets the platform's bare 404, which `_headers` does not reach.
    const options: TestOptions = status === 404 ? { knownGap: PREVIEW_NOT_FOUND_GAP } : {};

    test(
      `${path} (${status}) carries every security header`,
      async () => {
        const response = await site.get(path);
        assert.equal(response.status, status, `status of ${path}`);
        assertSecurityHeaders(path, response.headers);
      },
      options,
    );

    test(
      `${path} has exactly one Content-Security-Policy and is not immutable`,
      async () => {
        const response = await site.get(path);
        assert.equal(await cspHeaderCount(site, path), 1, `Content-Security-Policy headers on ${path}`);
        assertNotImmutable(path, response.headers);
      },
      options,
    );
  }

  test('a hashed /assets/* file carries every security header, one CSP, and is immutable', async () => {
    const path = await hashedAsset(site);
    const response = await site.get(path);
    assert.equal(response.status, 200, `status of ${path}`);
    assertSecurityHeaders(path, response.headers);
    assert.equal(await cspHeaderCount(site, path), 1, `Content-Security-Policy headers on ${path}`);
    assert.equal(response.headers.get('cache-control'), ASSET_CACHE_CONTROL, `cache-control on ${path}`);
  });

  test('/build-info.json is noindex (X-Robots-Tag) and not immutable', async () => {
    const response = await site.get('/build-info.json');
    assert.equal(response.status, 200, 'status of /build-info.json');
    assert.equal(response.headers.get('x-robots-tag'), 'noindex', 'X-Robots-Tag on /build-info.json');
    assertNotImmutable('/build-info.json', response.headers);
  });

  test('sitemap, robots, llms.txt and the OG image are not immutable', async () => {
    const og = await ogImagePath(site);
    const paths = og ? [...REVALIDATING_FILES, og] : REVALIDATING_FILES;
    for (const path of paths) {
      const response = await site.get(path);
      assertNotImmutable(path, response.headers);
    }
  });
});
