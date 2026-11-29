import { tanstackStart } from '@tanstack/react-start/plugin/vite';

import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { localizedPages } from './src/site/pages.ts';

export default defineConfig({
  // The prerenderer fetches from a local preview server; IPv4 avoids sporadic ::1 timeouts on Windows.
  preview: { host: '127.0.0.1' },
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
      // Non-indexable Pages (Not Found) are emitted flat (`fr/404.html`, which Workers' nearest-404 lookup finds, unlike
      // `fr/404/index.html`) and kept out of the sitemap.
      pages: localizedPages().map(({ page, path }) =>
        page.indexable ? { path } : { path, prerender: { outputPath: `${path}.html` }, sitemap: { exclude: true } },
      ),
    }),
    viteReact(),
    tailwindcss(),
  ],
});
