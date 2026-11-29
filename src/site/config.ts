/** The one canonical origin of the Site. Every absolute URL (canonical, hreflang, OG, sitemap, llms.txt) is built from it. */
export const SITE_URL = 'https://lionelmottet.dev';

/**
The default Open Graph image, shared by every Page. Unhashed at a stable public path (`public/og.png`) so share cards
survive rebuilds: the owner replaces the file in place.
*/
export const OG_IMAGE = { path: '/og.png', width: 1200, height: 630 } as const;

/**
The site icons in `public/`, linked from every page's head (Not Found included). Unhashed at stable paths, because
browsers request `/favicon.ico` on their own. `favicon.svg` is the LM monogram in the dark-theme accent; `favicon.ico`
(16/32/48) is rendered from it, and `apple-touch-icon.png` (180 × 180) is the owner's photo.
*/
export const ICON_LINKS = [
  { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
] as const;
