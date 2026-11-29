import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { llmsTxt } from '../../../src/site/discovery.ts';
import { baseLocale, locales, localizePath, type Locale } from '../../../src/site/locales.ts';
import { navPages, type NavPage } from '../../../src/site/pages.ts';
import { uiString } from '../../../src/site/ui-strings.ts';

/** Nav label (UI String `nav_<page id>`) of every nav Page: Paraglide is not loaded here. */
function pageLabels(locale: Locale): Record<NavPage['id'], string> {
  return Object.fromEntries(navPages.map(({ id }) => [id, uiString(locale, `nav_${id}`)])) as Record<NavPage['id'], string>;
}

/** Writes one llms.txt per Locale, at the Locale's root (`/llms.txt`, `/fr/llms.txt`). No llms-full.txt (spec). */
export default async function writeLlms(clientDirectory: string): Promise<void> {
  for (const locale of locales) {
    const directory = path.join(clientDirectory, locale === baseLocale ? '' : localizePath('/', locale));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'llms.txt'), llmsTxt(locale, pageLabels(locale)));
  }
}
