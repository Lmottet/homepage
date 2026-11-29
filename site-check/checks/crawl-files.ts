import assert from 'node:assert/strict';

import { defineCheck } from '../context.ts';

// sitemap.xml and robots.txt as crawlers read them. Expected values are written out by hand (ADR 0001, spec "SEO and GEO").
const SITE = 'https://lionelmottet.dev';

/** Each indexable Canonical URL with its alternates (en, fr, x-default). */
const SITEMAP: Readonly<Record<string, readonly (readonly [hreflang: string, href: string])[]>> = {
  [`${SITE}/`]: [
    ['en', `${SITE}/`],
    ['fr', `${SITE}/fr`],
    ['x-default', `${SITE}/`],
  ],
  [`${SITE}/fr`]: [
    ['en', `${SITE}/`],
    ['fr', `${SITE}/fr`],
    ['x-default', `${SITE}/`],
  ],
  [`${SITE}/projects`]: [
    ['en', `${SITE}/projects`],
    ['fr', `${SITE}/fr/projects`],
    ['x-default', `${SITE}/projects`],
  ],
  [`${SITE}/fr/projects`]: [
    ['en', `${SITE}/projects`],
    ['fr', `${SITE}/fr/projects`],
    ['x-default', `${SITE}/projects`],
  ],
  [`${SITE}/about`]: [
    ['en', `${SITE}/about`],
    ['fr', `${SITE}/fr/about`],
    ['x-default', `${SITE}/about`],
  ],
  [`${SITE}/fr/about`]: [
    ['en', `${SITE}/about`],
    ['fr', `${SITE}/fr/about`],
    ['x-default', `${SITE}/about`],
  ],
};

const byText = (a: string, b: string) => a.localeCompare(b);

/** `<url>` entries of a sitemap: loc and alternates. Split by hand: `xhtml:link` is awkward for CSS selectors. */
function sitemapEntries(xml: string): { loc: string; alternates: [string, string][] }[] {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block = '']) => ({
    loc: /<loc>([^<]*)<\/loc>/.exec(block)?.[1]?.trim() ?? '',
    alternates: [...block.matchAll(/<xhtml:link\b[^>]*>/g)].map(([tag]) => {
      const attribute = (name: string) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1] ?? '';
      return [attribute('hreflang'), attribute('href')] as [string, string];
    }),
  }));
}

export default defineCheck('crawl-files', ({ site, test }) => {
  async function htmlOf(path: string) {
    const response = await site.get(path);
    return response.html();
  }

  test('/sitemap.xml lists exactly the 6 Canonical URLs, each with its alternates', async () => {
    const response = await site.get('/sitemap.xml');
    assert.equal(response.status, 200, 'status of /sitemap.xml');
    const entries = sitemapEntries(response.body);
    assert.deepEqual(entries.map(({ loc }) => loc).toSorted(byText), Object.keys(SITEMAP).toSorted(byText), 'sitemap locs');
    for (const { loc, alternates } of entries) {
      assert.deepEqual(
        alternates.toSorted((a, b) => byText(a[0], b[0])),
        SITEMAP[loc],
        `alternates of ${loc}`,
      );
    }
    assert.ok(!/\/404\b/.test(response.body), 'the sitemap mentions a Not Found Page');
  });

  test('/robots.txt welcomes every crawler and AI agent, and points to the sitemap', async () => {
    const response = await site.get('/robots.txt');
    assert.equal(response.status, 200, 'status of /robots.txt');
    assert.match(response.headers.get('content-type') ?? '', /^text\/plain/, 'content type of /robots.txt');
    const groups = response.body
      .replaceAll('\r\n', '\n')
      .split(/\n\s*\n/)
      .map((group) =>
        group
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      );
    const lines = groups.flat();
    assert.ok(
      groups.some((group) => group.join('\n') === 'User-agent: *\nAllow: /'),
      'no "User-agent: *" / "Allow: /" group',
    );
    const aiGroup = groups.find((group) => group.includes('User-agent: Google-Extended'));
    assert.ok(aiGroup, 'no named AI-agent group with Google-Extended');
    for (const agent of ['GPTBot', 'ClaudeBot', 'PerplexityBot'])
      assert.ok(aiGroup.includes(`User-agent: ${agent}`), `${agent} missing from the AI-agent group`);
    assert.equal(aiGroup.at(-1), 'Allow: /', 'the AI-agent group must end with "Allow: /"');
    assert.ok(
      lines.every((line) => !line.toLowerCase().startsWith('disallow')),
      'robots.txt disallows something',
    );
    assert.ok(lines.includes(`Sitemap: ${SITE}/sitemap.xml`), 'no Sitemap line on the Site URL');
  });

  test('the OG image is served at its stable URL', async () => {
    const home = await htmlOf('/');
    const image = home.querySelector('meta[property="og:image"]')?.getAttribute('content');
    assert.ok(image, 'no og:image on /');
    assert.ok(image.startsWith(`${SITE}/`), `og:image is not on ${SITE}: ${image}`);
    const path = new URL(image).pathname;
    assert.ok(!path.startsWith('/assets/'), `og:image must stay unhashed, outside /assets/: ${path}`);
    const response = await site.get(path);
    assert.equal(response.status, 200, `status of ${path}`);
    assert.match(response.headers.get('content-type') ?? '', /^image\//, `content type of ${path}`);
  });
});
