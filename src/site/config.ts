/** The one canonical origin of the Site. Every absolute URL (canonical, hreflang, OG, sitemap, llms.txt) is built from it. */
export const SITE_URL = 'https://lionelmottet.dev';

/**
The default Open Graph image, shared by every Page. Unhashed at a stable public path (`public/og.png`) so share cards
survive rebuilds: the owner replaces the file in place.
*/
export const OG_IMAGE = { path: '/og.png', width: 1200, height: 630 } as const;
