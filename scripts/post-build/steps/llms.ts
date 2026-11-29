import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { Locale } from '../../../src/content/types.ts';
import { llmsTxt } from '../../../src/site/discovery.ts';
import { baseLocale, locales, localizePath } from '../../../src/site/locales.ts';

const root = path.resolve(import.meta.dirname, '..', '..', '..');

/** Nav labels (UI Strings `nav_<page id>`), read from the message files: Paraglide is not loaded here. */
async function pageLabels(locale: string) {
  const messages = JSON.parse(await readFile(path.join(root, 'messages', `${locale}.json`), 'utf8')) as Record<string, string>;
  const label = (key: string) => {
    const value = messages[key];
    if (!value) throw new Error(`llms.txt: UI String ${key} missing for ${locale}`);
    return value;
  };
  return { home: label('nav_home'), projects: label('nav_projects'), about: label('nav_about') };
}

/** Writes one llms.txt per Locale, at the Locale's root (`/llms.txt`, `/fr/llms.txt`). No llms-full.txt (spec). */
export default async function writeLlms(clientDirectory: string): Promise<void> {
  for (const locale of locales) {
    const directory = path.join(clientDirectory, locale === baseLocale ? '' : localizePath('/', locale));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'llms.txt'), llmsTxt(locale as Locale, await pageLabels(locale)));
  }
}
