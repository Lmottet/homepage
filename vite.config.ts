import { tanstackStart } from '@tanstack/react-start/plugin/vite';

import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { SITE_URL } from './src/site/config.ts';
import { localizedPages } from './src/site/pages.ts';
import { alternates } from './src/site/urls.ts';

export default defineConfig({
  // The prerenderer fetches from a local preview server; IPv4 avoids sporadic ::1 timeouts on Windows.
  preview: { host: '127.0.0.1' },
  // Fonts stay separate files: inlined into the CSS, every visitor would download them whatever their unicode-range.
  build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
  plugins: [
    // Options live in project.inlang/paraglide.config.ts, shared with the CLI compile step.
    paraglideVitePlugin({ project: './project.inlang', outdir: './src/paraglide', outputStructure: 'message-modules' }),
    tanstackStart({
      prerender: {
        enabled: true,
        // Explicit Page × Locale list from the Page registry: crawling and auto-discovery both miss Localized Pages.
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
        failOnError: true,
        retryCount: 2,
      },
      // Built-in sitemap: one entry per indexable Localized Page, with its hreflang alternates. `pages.json`, which this
      // also writes, is removed by a post-build step.
      sitemap: { enabled: true, host: SITE_URL },
      // Non-indexable Pages (Not Found) are emitted flat (`fr/404.html`, which Workers' nearest-404 lookup finds, unlike
      // `fr/404/index.html`) and kept out of the sitemap.
      pages: localizedPages().map(({ page, path }) =>
        page.indexable
          ? { path, sitemap: { alternateRefs: alternates(page.path) } }
          : { path, prerender: { outputPath: `${path}.html` }, sitemap: { exclude: true } },
      ),
    }),
    viteReact(),
    tailwindcss(),
  ],
});
