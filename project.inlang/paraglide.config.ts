// Shared by the Paraglide CLI (`paraglide` script, before lint and tsc) and the Vite plugin, so both compile identically.
import { defineConfig } from '@inlang/paraglide-js';

export default defineConfig({
  outdir: './src/paraglide',
  // The URL decides the Locale, then the Default Locale. No cookie or browser-language strategy: never redirect.
  strategy: ['url', 'baseLocale'],
  outputStructure: 'message-modules',
  // Agrees with Router `trailingSlash: 'never'` and Workers `drop-trailing-slash`: without it, localizing `/` gives `/fr/`.
  trailingSlash: 'never',
  emitTsDeclarations: true,
});
